// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TokeNiMhel
 * @dev Simple ERC20 Token with minting capabilities.
 */
contract TokeNiMhel is ERC20, Ownable {
    /**
     * @dev Constructor that gives msg.sender all of existing tokens.
     * @param initialSupply Initial supply of tokens to mint to the deployer
     */
    constructor(uint256 initialSupply) ERC20("TokeNiMhel", "TNM") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @dev Function to mint new tokens.
     * @param to The address that will receive the minted tokens.
     * @param amount The amount of tokens to mint.
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
