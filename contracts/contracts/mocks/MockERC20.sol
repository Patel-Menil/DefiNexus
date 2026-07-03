// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title MockERC20
/// @notice Free test token used as the vault's underlying asset on the local chain.
///         Anyone can `faucet()` themselves some tokens for testing.
contract MockERC20 is ERC20, Ownable {
    uint8 private immutable _customDecimals;

    constructor(string memory name_, string memory symbol_, uint8 decimals_)
        ERC20(name_, symbol_)
        Ownable(msg.sender)
    {
        _customDecimals = decimals_;
    }

    function decimals() public view override returns (uint8) {
        return _customDecimals;
    }

    /// @notice Owner mint (used by the deploy script to seed accounts).
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    /// @notice Public faucet — grab 1,000 tokens for testing.
    function faucet() external {
        _mint(msg.sender, 1_000 * (10 ** _customDecimals));
    }
}
