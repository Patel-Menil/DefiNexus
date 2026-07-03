// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {BaseStrategy} from "./BaseStrategy.sol";

/// @title MockStrategy
/// @notice A minimal concrete strategy for local dev. It simply custodies `want`
///         tokens and reports its balance. `harvest()` is a no-op gain of 0.
///         Stands in for AaveStrategy / CompoundStrategy in the free/local build.
contract MockStrategy is BaseStrategy {
    using SafeERC20 for IERC20;

    constructor(address vault_, address want_, address guardian_)
        BaseStrategy(vault_, want_, guardian_)
    {}

    function estimatedTotalAssets() public view override returns (uint256) {
        return want.balanceOf(address(this));
    }

    function harvest() external override {
        // No external protocol on the local chain — nothing to compound.
        emit Harvested(0);
    }

    function _emergencyExit() internal override {
        uint256 bal = want.balanceOf(address(this));
        if (bal > 0) {
            want.safeTransfer(vault, bal);
        }
    }
}
