// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {ERC20} from "@openzeppelin/contracts@5.4.0/token/ERC20/ERC20.sol";

/// @title Token ERC-20 para o desafio da DIO
contract PortfolioToken is ERC20 {
    constructor() ERC20("Portfolio Token", "PFT") {
        _mint(msg.sender, 1_000_000 * 10 ** uint256(decimals()));
    }
}
