// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {PriceOracle} from "../oracles/PriceOracle.sol";
import {DeFiNexusConfig} from "../core/DeFiNexusConfig.sol";

/// @title DeFiNexusLending
/// @notice A minimal collateralized lending market (blueprint §5 lending module).
///         Users deposit ONE collateral token and borrow ONE debt token against it.
///         Every borrow / collateral-withdrawal is gated on-chain by the liquidation
///         threshold from DeFiNexusConfig: the transaction REVERTS if it would push the
///         borrower's health factor below 1. Prices come from PriceOracle, which on a
///         mainnet fork reads real Chainlink feeds.
///
///         Health factor = (collateralUSD * liquidationThreshold) / debtUSD
///         HF >= 1e18  => safe. HF < 1e18 => would be liquidatable => blocked.
contract DeFiNexusLending is ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 public constant WAD = 1e18;
    uint256 public constant MAX_BPS = 10_000;

    IERC20 public immutable collateralToken;
    IERC20 public immutable debtToken;
    uint8 public immutable collateralDecimals;
    uint8 public immutable debtDecimals;

    PriceOracle public immutable oracle;
    DeFiNexusConfig public immutable config;

    mapping(address => uint256) public collateralOf; // raw collateral token units
    mapping(address => uint256) public debtOf;       // raw debt token units

    uint256 public totalCollateral;
    uint256 public totalDebt;

    event CollateralDeposited(address indexed user, uint256 amount);
    event CollateralWithdrawn(address indexed user, uint256 amount);
    event Borrowed(address indexed user, uint256 amount);
    event Repaid(address indexed user, uint256 amount);

    error ZeroAmount();
    error InsufficientCollateral();
    error InsufficientLiquidity();
    error NoDebt();
    /// @notice Thrown when an action would breach the liquidation threshold.
    error HealthFactorTooLow(uint256 healthFactor);

    constructor(
        address collateral_,
        address debt_,
        address oracle_,
        address config_
    ) {
        collateralToken = IERC20(collateral_);
        debtToken = IERC20(debt_);
        collateralDecimals = IERC20Metadata(collateral_).decimals();
        debtDecimals = IERC20Metadata(debt_).decimals();
        oracle = PriceOracle(oracle_);
        config = DeFiNexusConfig(config_);
    }

    // --------------------------------------------------------------------- //
    //                              Views                                    //
    // --------------------------------------------------------------------- //

    /// @notice Current liquidation threshold (bps) sourced live from Config.
    function liquidationThresholdBps() public view returns (uint256) {
        return config.liquidationThreshold();
    }

    function collateralValueUSD(address user) public view returns (uint256) {
        return oracle.valueUSD(address(collateralToken), collateralOf[user], collateralDecimals);
    }

    function debtValueUSD(address user) public view returns (uint256) {
        return oracle.valueUSD(address(debtToken), debtOf[user], debtDecimals);
    }

    /// @notice Health factor scaled to 1e18. Returns max uint if user has no debt.
    function healthFactor(address user) public view returns (uint256) {
        uint256 debtUSD = debtValueUSD(user);
        if (debtUSD == 0) return type(uint256).max;
        uint256 collUSD = collateralValueUSD(user);
        uint256 threshold = liquidationThresholdBps();
        // (collateralUSD * threshold / MAX_BPS) / debtUSD, kept in 1e18.
        return (collUSD * threshold * WAD) / (MAX_BPS * debtUSD);
    }

    /// @notice Max debt token units the user could still borrow while staying safe (HF >= 1).
    function maxBorrowable(address user) external view returns (uint256) {
        uint256 collUSD = collateralValueUSD(user);
        uint256 threshold = liquidationThresholdBps();
        uint256 borrowCapUSD = (collUSD * threshold) / MAX_BPS; // HF == 1 boundary
        uint256 debtUSD = debtValueUSD(user);
        if (borrowCapUSD <= debtUSD) return 0;
        uint256 remainingUSD = borrowCapUSD - debtUSD;
        uint256 price = oracle.getPrice(address(debtToken)); // 1e18 per whole token
        return (remainingUSD * (10 ** debtDecimals)) / price;
    }

    // --------------------------------------------------------------------- //
    //                             Actions                                   //
    // --------------------------------------------------------------------- //

    function depositCollateral(uint256 amount) external nonReentrant {
        if (amount == 0) revert ZeroAmount();
        collateralToken.safeTransferFrom(msg.sender, address(this), amount);
        collateralOf[msg.sender] += amount;
        totalCollateral += amount;
        emit CollateralDeposited(msg.sender, amount);
    }

    /// @notice Borrow debt tokens. REVERTS if it would breach the liquidation threshold.
    function borrow(uint256 amount) external nonReentrant {
        if (amount == 0) revert ZeroAmount();
        if (debtToken.balanceOf(address(this)) < amount) revert InsufficientLiquidity();

        debtOf[msg.sender] += amount;
        totalDebt += amount;

        // Gate on the on-chain liquidation threshold.
        uint256 hf = healthFactor(msg.sender);
        if (hf < WAD) revert HealthFactorTooLow(hf);

        debtToken.safeTransfer(msg.sender, amount);
        emit Borrowed(msg.sender, amount);
    }

    function repay(uint256 amount) external nonReentrant {
        if (amount == 0) revert ZeroAmount();
        uint256 debt = debtOf[msg.sender];
        if (debt == 0) revert NoDebt();
        if (amount > debt) amount = debt;

        debtToken.safeTransferFrom(msg.sender, address(this), amount);
        debtOf[msg.sender] = debt - amount;
        totalDebt -= amount;
        emit Repaid(msg.sender, amount);
    }

    /// @notice Withdraw collateral. REVERTS if it would breach the liquidation threshold.
    function withdrawCollateral(uint256 amount) external nonReentrant {
        if (amount == 0) revert ZeroAmount();
        uint256 bal = collateralOf[msg.sender];
        if (amount > bal) revert InsufficientCollateral();

        collateralOf[msg.sender] = bal - amount;
        totalCollateral -= amount;

        // Only need to re-check safety if the user still owes something.
        if (debtOf[msg.sender] > 0) {
            uint256 hf = healthFactor(msg.sender);
            if (hf < WAD) revert HealthFactorTooLow(hf);
        }

        collateralToken.safeTransfer(msg.sender, amount);
        emit CollateralWithdrawn(msg.sender, amount);
    }
}
