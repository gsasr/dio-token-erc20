# Portfolio Token (PFT)

Token ERC-20 de oferta fixa criado para o desafio da DIO ministrado por Ricardo Zago. O contrato foi compilado, implantado e exercitado em uma EVM local com Ganache. O deploy público na Ethereum Sepolia foi confirmado no bloco 12338348.

## Contrato

O [contrato PortfolioToken](contracts/PortfolioToken.sol) usa Solidity 0.8.30 e a implementação ERC-20 do OpenZeppelin Contracts 5.4.0. O construtor emite toda a oferta para a conta que faz o deploy. Depois da implantação, a oferta permanece fixa. O contrato expõe as operações ERC-20 para consultar saldos, transferir e delegar gastos.

| Propriedade | Valor |
| --- | --- |
| Nome | Portfolio Token |
| Símbolo | PFT |
| Casas decimais | 18 |
| Oferta total | 1.000.000 PFT |
| Retorno de `totalSupply()` | `1000000000000000000000000` |
| Beneficiário inicial | Conta que envia a transação de deploy |

Cada PFT corresponde a 10¹⁸ unidades mínimas. Para transferir 25 PFT pelo Remix, informe `25000000000000000000` no campo `value` da função `transfer`.

## Evidência local

![Saída da execução local com cinco verificações aprovadas e nenhuma falha](docs/verificacao-local.svg)

A imagem foi renderizada a partir da saída de uma execução real em Ganache. Ela registra a compilação, o deploy local, a emissão inicial, a transferência, o consumo de permissão em `transferFrom` e a rejeição de três operações inválidas. O relatório do Node contabiliza cinco subtestes e o teste que os agrupa.

Para reproduzir localmente, use Node.js 22 ou 24 com npm na raiz do projeto.

```bash
npm ci
npm test
```

## Compilar e testar no Remix

1. Abra o [Remix](https://remix.ethereum.org/). No **File Explorer**, crie `contracts/PortfolioToken.sol` e cole o conteúdo do contrato. O Remix resolve a dependência fixada pelo import durante a compilação.
2. Em **Solidity Compiler**, selecione **0.8.30**, defina **EVM Version** como **shanghai** nas configurações avançadas e deixe **Enable optimization** desmarcado. Compile `PortfolioToken.sol`.
3. Em **Deploy & Run Transactions**, selecione um ambiente **Remix VM** para ensaiar. Escolha **PortfolioToken**, deixe **Value** em `0` e clique em **Deploy**. O construtor não tem argumentos.
4. Em **Deployed Contracts**, consulte `name`, `symbol`, `decimals`, `totalSupply` e `balanceOf` da conta de deploy. Transfira 25 PFT para outra conta da VM e confirme o saldo de ambas.

## Implantar na Sepolia com MetaMask

1. Instale a extensão pelo [site do MetaMask](https://metamask.io/). No seletor de redes, habilite **Mostrar redes de teste** e selecione **Sepolia**. Para conferir a rede ou consultar RPCs públicos, acesse [Ethereum Sepolia no RPC.info](https://rpc.info/ethereum-sepolia). O identificador é **11155111**, a moeda de gás é **ETH de teste** e o explorador é o [Sepolia Etherscan](https://sepolia.etherscan.io/).
2. Obtenha ETH de teste para o endereço que vai implantar o contrato. Veja as opções na [documentação da Ethereum](https://ethereum.org/developers/docs/networks/#sepolia). O [faucet do MetaMask Developer](https://support.metamask.com/develop/blockchain-networks/testnets/using-the-testnet-faucet/) requer uma conta vinculada ao painel de desenvolvedor para solicitar saldo.
3. No Remix, em **Deploy & Run Transactions**, escolha **Browser Extension** e conecte o MetaMask. A opção pode aparecer como **Injected Provider – MetaMask** em outras versões. Confira que o ambiente está na Sepolia e que a conta exibida tem saldo de teste.
4. Selecione **PortfolioToken**, deixe **Value** em `0`, clique em **Deploy** e assine a transação no MetaMask. Após a confirmação, copie do terminal do Remix o hash da transação e, em **Deployed Contracts**, o endereço do contrato.
5. Busque o hash no [Sepolia Etherscan](https://sepolia.etherscan.io/) e confirme o status **Success**. No Remix, consulte `totalSupply()` e `balanceOf` da conta de deploy para conferir o estado inicial.

### Registro do deploy público

| Evidência | Resultado |
| --- | --- |
| Rede | Ethereum Sepolia (11155111) |
| Bloco | 12338348 |
| Endereço do contrato | [`0xefAC60659D704AE342BF1e246B72609B6961e747`](https://eth-sepolia.blockscout.com/address/0xefAC60659D704AE342BF1e246B72609B6961e747?tab=contract) |
| Transação de deploy | [`0x042e48cd0bfbe89be0219b02fba92f7a3e0553491ed47df9f50e0d6cc7b2d2c7`](https://eth-sepolia.blockscout.com/tx/0x042e48cd0bfbe89be0219b02fba92f7a3e0553491ed47df9f50e0d6cc7b2d2c7) |
| Oferta e casas decimais | [1.000.000 PFT com 18 casas decimais](https://eth-sepolia.blockscout.com/token/0xefAC60659D704AE342BF1e246B72609B6961e747) |
| Código-fonte verificado | [Blockscout](https://eth-sepolia.blockscout.com/address/0xefAC60659D704AE342BF1e246B72609B6961e747?tab=contract) e [Sourcify](https://repo.sourcify.dev/11155111/0xefAC60659D704AE342BF1e246B72609B6961e747/) |

A transação de criação consta como **Success** no Blockscout. A consulta `balanceOf` feita no Remix retornou `1000000000000000000000000` unidades mínimas para a conta que fez o deploy, correspondentes a 1.000.000 PFT.

Projeto do desafio **Criando o Seu Primeiro Token do Zero**, da DIO.

## Referências

- [Código-base indicado no desafio](https://github.com/relsi/web3-blockchain-classes/blob/main/token.sol) e [versão Solidity 0.4.24](https://academiapme-my.sharepoint.com/:t:/g/personal/renato_dio_me/ERurYEjAXLZFhtF9CWrk_7YBUw4Me9_pQ7idwhfgpNcXmg?e=V2huVF). Os links foram preservados como referências do enunciado. O código-fonte indicado não pôde ser recuperado nesta execução. A implementação deste projeto segue o padrão ERC-20 e a documentação do OpenZeppelin.
- [Especificação ERC-20 (EIP-20)](https://eips.ethereum.org/EIPS/eip-20)
- [Emissão de ERC-20 com OpenZeppelin](https://docs.openzeppelin.com/contracts/5.x/erc20-supply)
- [Deploy no Remix](https://remix-ide.readthedocs.io/en/latest/create_deploy.html)
