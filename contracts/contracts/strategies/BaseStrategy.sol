// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {IStrategy} from "../interfaces/IStrategy.sol";

/// @title BaseStrategy
/// @notice Abstract base for all yield strategies (§6.1 #3). One concrete strategy per protocol.
abstract contract BaseStrategy is IStrategy {
    using SafeERC20 for IERC20;

    address public immutable vault;
    IERC20 public immutable want; // underlying asset
    address public guardian;

    event Harvested(uint256 gain);
    event EmergencyExitEnabled();

    error OnlyVault();
    error OnlyGuardian();

    modifier onlyVault() {
        if (msg.sender != vault) revert OnlyVault();
        _;
    }

    modifier onlyGuardian() {
        if (msg.sender != guardian) revert OnlyGuardian();
        _;
    }

    constructor(address vault_, address want_, address guardian_) {
        vault = vault_;
        want = IERC20(want_);
        guardian = guardian_;
    }

    function asset() external view returns (address) {
        return address(want);
    }

    /// @dev Concrete strategies must implement accounting + harvesting.
    function estimatedTotalAssets() public view virtual returns (uint256);

    function harvest() external virtual;

    function emergencyExit() external virtual onlyGuardian {
        emit EmergencyExitEnabled();
        _emergencyExit();
    }

    function _emergencyExit() internal virtual;
}
