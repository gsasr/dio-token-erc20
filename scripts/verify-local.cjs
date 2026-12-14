const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { BrowserProvider, ContractFactory, ZeroAddress, parseUnits } = require("ethers");
const ganache = require("ganache");
const solc = require("solc");

const sourcePath = "contracts/PortfolioToken.sol";
const projectRoot = path.join(__dirname, "..");
const dependencyRoot = path.dirname(require.resolve("@openzeppelin/contracts/package.json"));
const dependencyPrefix = "@openzeppelin/contracts@5.4.0/";

function loadImport(importPath) {
    if (!importPath.startsWith(dependencyPrefix)) {
        return { error: "Importação inesperada: " + importPath };
    }
    const dependencyPath = importPath.slice(dependencyPrefix.length);
    return { contents: fs.readFileSync(path.join(dependencyRoot, dependencyPath), "utf8") };
}

function compile() {
    const input = {
        language: "Solidity",
        sources: {
            [sourcePath]: { content: fs.readFileSync(path.join(projectRoot, sourcePath), "utf8") }
        },
        settings: {
            evmVersion: "shanghai",
            optimizer: { enabled: false },
            outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } }
        }
    };
    const output = JSON.parse(solc.compile(JSON.stringify(input), { import: loadImport }));
    const errors = (output.errors ?? []).filter((item) => item.severity === "error");
    assert.equal(errors.length, 0, errors.map((item) => item.formattedMessage).join("\n"));
    return output.contracts[sourcePath].PortfolioToken;
}

test("Portfolio Token em uma EVM local (Ganache)", async (t) => {
    const chain = ganache.provider({
        chain: { hardfork: "shanghai" },
        logging: { quiet: true }
    });
    const provider = new BrowserProvider(chain);
    provider.pollingInterval = 100;

    t.after(async () => {
        provider.destroy();
        await chain.disconnect();
    });

    const [deployer, recipient, spender] = await Promise.all([0, 1, 2].map((i) => provider.getSigner(i)));
    const [owner, recipientAddress, spenderAddress] = await Promise.all(
        [deployer, recipient, spender].map((signer) => signer.getAddress())
    );
    const supply = parseUnits("1000000", 18);
    const amount = parseUnits("25", 18);

    const artifact = compile();
    const factory = new ContractFactory(artifact.abi, artifact.evm.bytecode.object, deployer);
    const token = await factory.deploy();
    const deployment = await token.deploymentTransaction().wait();

    await t.test("Compilação, deploy e evento de emissão", () => {
        assert.equal(deployment.status, 1);
        const event = token.interface.parseLog(deployment.logs[0]);
        assert.equal(event.name, "Transfer");
        assert.deepEqual([...event.args], [ZeroAddress, owner, supply]);
    });

    await t.test("Metadados, oferta de 1 milhão e saldo inicial", async () => {
        assert.equal(await token.name(), "Portfolio Token");
        assert.equal(await token.symbol(), "PFT");
        assert.equal(await token.decimals(), 18n);
        assert.equal(await token.totalSupply(), supply);
        assert.equal(await token.balanceOf(owner), supply);
        assert.equal(await token.balanceOf(recipientAddress), 0n);
    });

    await t.test("Transferência de 25 PFT e atualização dos dois saldos", async () => {
        await (await token.transfer(recipientAddress, amount)).wait();
        assert.equal(await token.balanceOf(recipientAddress), amount);
        assert.equal(await token.balanceOf(owner), supply - amount);
    });

    await t.test("Aprovação, transferência delegada e consumo da permissão", async () => {
        const allowance = parseUnits("10", 18);
        const delegatedAmount = parseUnits("4", 18);
        await (await token.approve(spenderAddress, allowance)).wait();
        assert.equal(await token.allowance(owner, spenderAddress), allowance);
        await (await token.connect(spender).transferFrom(owner, recipientAddress, delegatedAmount)).wait();
        assert.equal(await token.allowance(owner, spenderAddress), allowance - delegatedAmount);
        assert.equal(await token.balanceOf(recipientAddress), amount + delegatedAmount);
        assert.equal(await token.balanceOf(owner), supply - amount - delegatedAmount);
    });

    await t.test("Rejeição por saldo insuficiente, destino zero e permissão insuficiente", async () => {
        await assert.rejects(
            token.connect(recipient).transfer.staticCall(owner, supply),
            /ERC20InsufficientBalance/
        );
        await assert.rejects(token.transfer.staticCall(ZeroAddress, 1n), /ERC20InvalidReceiver/);
        await assert.rejects(
            token.connect(spender).transferFrom.staticCall(owner, recipientAddress, amount),
            /ERC20InsufficientAllowance/
        );
        assert.equal(await token.totalSupply(), supply);
    });
});
