// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {IAggregatorV3} from "../interfaces/IAggregatorV3.sol";

/// @title PriceOracle
/// @notice USD price source for the lending market. Each token maps to a Chainlink
///         aggregator. On a MAINNET FORK these aggregators are the real deployed
///         Chainlink feeds, so `getPrice` returns live real-world prices.
///         A per-token staleness guard reverts on outdated rounds.
contract PriceOracle is AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    uint256 public constant PRICE_SCALE = 1e18; // all prices normalized to 1e18 = $1

    struct Feed {
        address aggregator; // Chainlink aggregator address
        uint8 feedDecimals; // aggregator's own decimals (usually 8)
        uint256 maxStale;   // max seconds since updatedAt before revert
        uint256 fallbackPrice; // used when aggregator == address(0) (local, no fork)
    }

    mapping(address => Feed) public feeds;

    event FeedSet(address indexed token, address aggregator, uint256 fallbackPrice);

    error NoFeed(address token);
    error StalePrice(address token);
    error BadPrice(address token);

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
    }

    /// @notice Point a token at a real Chainlink aggregator (fork mode).
    function setFeed(address token, address aggregator, uint256 maxStale)
        external
        onlyRole(ADMIN_ROLE)
    {
        uint8 dec = IAggregatorV3(aggregator).decimals();
        feeds[token] = Feed(aggregator, dec, maxStale, 0);
        emit FeedSet(token, aggregator, 0);
    }

    /// @notice Set a fixed fallback price (local mode with no fork). 1e18 = $1.
    function setFallbackPrice(address token, uint256 price18)
        external
        onlyRole(ADMIN_ROLE)
    {
        feeds[token] = Feed(address(0), 18, 0, price18);
        emit FeedSet(token, address(0), price18);
    }

    /// @notice Returns the token's USD price scaled to 1e18 (so $1 == 1e18).
    function getPrice(address token) public view returns (uint256) {
        Feed memory f = feeds[token];

        // Fallback (offline/local) path.
        if (f.aggregator == address(0)) {
            if (f.fallbackPrice == 0) revert NoFeed(token);
            return f.fallbackPrice;
        }

        (, int256 answer, , uint256 updatedAt, ) =
            IAggregatorV3(f.aggregator).latestRoundData();
        if (answer <= 0) revert BadPrice(token);
        if (f.maxStale != 0 && block.timestamp - updatedAt > f.maxStale) {
            revert StalePrice(token);
        }

        // Normalize aggregator decimals -> 1e18.
        uint256 price = uint256(answer);
        if (f.feedDecimals < 18) {
            price = price * (10 ** (18 - f.feedDecimals));
        } else if (f.feedDecimals > 18) {
            price = price / (10 ** (f.feedDecimals - 18));
        }
        return price;
    }

    /// @notice USD value (1e18) of `amount` of `token`, given the token's own decimals.
    function valueUSD(address token, uint256 amount, uint8 tokenDecimals)
        external
        view
        returns (uint256)
    {
        uint256 price = getPrice(token); // 1e18 per whole token
        return (amount * price) / (10 ** tokenDecimals);
    }
}
