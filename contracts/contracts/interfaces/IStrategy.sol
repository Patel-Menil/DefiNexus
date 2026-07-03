// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title IStrategy
/// @notice Adapter interface — one strategy per external protocol (Aave, Compound, ...).
interface IStrategy {
    /// @notice The underlying asset this strategy invests.
    function asset() external view returns (address);

    /// @notice Best-effort estimate of total assets controlled by the strategy.
    function estimatedTotalAssets() external view returns (uint256);

    /// @notice Collect and compound rewards.
    function harvest() external;

    /// @notice Guardian-only escape hatch: pull everything back to the vault.
    function emergencyExit() external;
}
