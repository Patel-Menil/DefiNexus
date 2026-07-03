// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

/// @title DeFiNexusRegistry
/// @notice Central registry of protocols, adapters and whitelisted strategies (§6.1 #1).
contract DeFiNexusRegistry is AccessControl, Pausable {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");

    struct Protocol {
        string name;
        address adapter;
        bool active;
    }

    // protocolId (keccak of slug) => Protocol
    mapping(bytes32 => Protocol) private _protocols;
    // strategy address => whitelisted?
    mapping(address => bool) public strategyWhitelist;

    bytes32[] public protocolIds;

    event ProtocolRegistered(bytes32 indexed id, string name, address adapter);
    event ProtocolDeregistered(bytes32 indexed id);
    event AdapterUpdated(bytes32 indexed id, address adapter);
    event StrategyWhitelisted(address indexed strategy, bool allowed);

    error ProtocolAlreadyExists();
    error ProtocolNotFound();
    error Unauthorized();

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(OPERATOR_ROLE, admin);
    }

    function registerProtocol(string calldata slug, string calldata name, address adapter)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        bytes32 id = keccak256(bytes(slug));
        if (_protocols[id].adapter != address(0) || _protocols[id].active) revert ProtocolAlreadyExists();
        _protocols[id] = Protocol({name: name, adapter: adapter, active: true});
        protocolIds.push(id);
        emit ProtocolRegistered(id, name, adapter);
    }

    function deregisterProtocol(bytes32 id) external onlyRole(ADMIN_ROLE) {
        if (!_protocols[id].active) revert ProtocolNotFound();
        _protocols[id].active = false;
        emit ProtocolDeregistered(id);
    }

    function updateAdapter(bytes32 id, address adapter) external onlyRole(OPERATOR_ROLE) {
        if (!_protocols[id].active) revert ProtocolNotFound();
        _protocols[id].adapter = adapter;
        emit AdapterUpdated(id, adapter);
    }

    function setStrategyWhitelist(address strategy, bool allowed) external onlyRole(ADMIN_ROLE) {
        strategyWhitelist[strategy] = allowed;
        emit StrategyWhitelisted(strategy, allowed);
    }

    function getProtocol(bytes32 id) external view returns (Protocol memory) {
        return _protocols[id];
    }

    function protocolCount() external view returns (uint256) {
        return protocolIds.length;
    }

    // ----- Emergency pause (§14.2) -----
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
}
