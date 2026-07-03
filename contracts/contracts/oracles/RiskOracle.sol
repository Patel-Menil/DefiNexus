// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

/// @title RiskOracle
/// @notice On-chain risk scores per protocol (0-100, 100 = safest). §6.1 #4.
///         Exposes a minimal Chainlink-style read interface.
contract RiskOracle is AccessControl {
    bytes32 public constant UPDATER_ROLE = keccak256("UPDATER_ROLE");

    struct ScoreData {
        uint256 score;      // 0..100
        uint256 updatedAt;  // block timestamp
    }

    mapping(address => ScoreData) private _scores;

    event RiskScoreUpdated(address indexed protocol, uint256 score, uint256 updatedAt);

    error ScoreOutOfRange();

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(UPDATER_ROLE, admin);
    }

    function updateRiskScore(address protocol, uint256 score) external onlyRole(UPDATER_ROLE) {
        if (score > 100) revert ScoreOutOfRange();
        _scores[protocol] = ScoreData({score: score, updatedAt: block.timestamp});
        emit RiskScoreUpdated(protocol, score, block.timestamp);
    }

    function getRiskScore(address protocol) external view returns (uint256) {
        return _scores[protocol].score;
    }

    /// @notice Chainlink-compatible latest answer (score + timestamp).
    function latestRoundData(address protocol)
        external
        view
        returns (uint256 answer, uint256 updatedAt)
    {
        ScoreData memory d = _scores[protocol];
        return (d.score, d.updatedAt);
    }
}
