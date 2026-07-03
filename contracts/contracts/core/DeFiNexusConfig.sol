// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

/// @title DeFiNexusConfig
/// @notice Global protocol configuration with a simple timelock on sensitive changes (§6.1 #5).
contract DeFiNexusConfig is AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    uint256 public constant MAX_BPS = 10_000; // 100%
    uint256 public constant TIMELOCK_DELAY = 48 hours;

    uint256 public protocolFeeBps;         // e.g. 100 = 1%
    uint256 public liquidationThreshold;   // in bps, e.g. 8000 = 80%

    // Timelock state for the liquidation threshold change.
    uint256 public pendingLiquidationThreshold;
    uint256 public liquidationThresholdEta;

    event ConfigUpdated(string key, uint256 value);
    event TimelockStarted(string key, uint256 value, uint256 eta);

    error InvalidValue();
    error TimelockNotReady();
    error NothingPending();

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        protocolFeeBps = 100;          // 1%
        liquidationThreshold = 8000;   // 80%
    }

    /// @notice Fee changes take effect immediately but are capped.
    function setProtocolFee(uint256 bps) external onlyRole(ADMIN_ROLE) {
        if (bps > 1_000) revert InvalidValue(); // hard cap 10%
        protocolFeeBps = bps;
        emit ConfigUpdated("protocolFeeBps", bps);
    }

    /// @notice Step 1: queue a liquidation threshold change behind the timelock.
    function queueLiquidationThreshold(uint256 bps) external onlyRole(ADMIN_ROLE) {
        if (bps == 0 || bps > MAX_BPS) revert InvalidValue();
        pendingLiquidationThreshold = bps;
        liquidationThresholdEta = block.timestamp + TIMELOCK_DELAY;
        emit TimelockStarted("liquidationThreshold", bps, liquidationThresholdEta);
    }

    /// @notice Step 2: execute the queued change after the delay elapses.
    function executeLiquidationThreshold() external onlyRole(ADMIN_ROLE) {
        if (liquidationThresholdEta == 0) revert NothingPending();
        if (block.timestamp < liquidationThresholdEta) revert TimelockNotReady();
        liquidationThreshold = pendingLiquidationThreshold;
        liquidationThresholdEta = 0;
        emit ConfigUpdated("liquidationThreshold", liquidationThreshold);
    }
}
