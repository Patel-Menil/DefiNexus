const { expect } = require("chai");
const { ethers } = require("hardhat");

// Verifies the liquidation threshold is enforced ON-CHAIN by DeFiNexusLending,
// using fixed fallback prices (dnETH = $3000, dnUSD = $1) so no fork is needed.
describe("DeFiNexusLending — threshold enforcement", function () {
  const WAD = 10n ** 18n;
  let collateral, debt, priceOracle, config, lending;
  let owner, alice;

  beforeEach(async function () {
    [owner, alice] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    debt = await MockERC20.deploy("DeFi Nexus USD", "dnUSD", 18);
    collateral = await MockERC20.deploy("DeFi Nexus ETH", "dnETH", 18);

    const PriceOracle = await ethers.getContractFactory("PriceOracle");
    priceOracle = await PriceOracle.deploy(owner.address);
    await priceOracle.setFallbackPrice(await collateral.getAddress(), ethers.parseUnits("3000", 18));
    await priceOracle.setFallbackPrice(await debt.getAddress(), ethers.parseUnits("1", 18));

    const Config = await ethers.getContractFactory("DeFiNexusConfig");
    config = await Config.deploy(owner.address); // liquidationThreshold = 8000 bps (80%)

    const Lending = await ethers.getContractFactory("DeFiNexusLending");
    lending = await Lending.deploy(
      await collateral.getAddress(),
      await debt.getAddress(),
      await priceOracle.getAddress(),
      await config.getAddress()
    );

    // Seed market liquidity + user collateral.
    await debt.mint(await lending.getAddress(), ethers.parseUnits("100000", 18));
    await collateral.mint(alice.address, ethers.parseUnits("10", 18)); // 10 dnETH = $30,000
    await collateral.connect(alice).approve(await lending.getAddress(), ethers.MaxUint256);
    await lending.connect(alice).depositCollateral(ethers.parseUnits("1", 18)); // 1 dnETH = $3,000
  });

  it("allows a borrow that stays within the threshold", async function () {
    // $3,000 collateral * 80% = $2,400 max. Borrow $2,000 -> safe.
    await expect(lending.connect(alice).borrow(ethers.parseUnits("2000", 18)))
      .to.emit(lending, "Borrowed");
    const hf = await lending.healthFactor(alice.address);
    expect(hf).to.be.greaterThan(WAD); // HF > 1
  });

  it("reverts a borrow that breaches the threshold", async function () {
    // $2,400 max borrow; asking $2,500 must revert on-chain.
    await expect(lending.connect(alice).borrow(ethers.parseUnits("2500", 18)))
      .to.be.revertedWithCustomError(lending, "HealthFactorTooLow");
  });

  it("reverts a collateral withdrawal that would breach the threshold", async function () {
    await lending.connect(alice).borrow(ethers.parseUnits("2000", 18)); // HF just above 1
    // Removing collateral now would push HF below 1.
    await expect(lending.connect(alice).withdrawCollateral(ethers.parseUnits("0.5", 18)))
      .to.be.revertedWithCustomError(lending, "HealthFactorTooLow");
  });

  it("tracks maxBorrowable at the threshold boundary", async function () {
    const max = await lending.maxBorrowable(alice.address);
    // $2,400 at $1/dnUSD == 2400 tokens.
    expect(max).to.equal(ethers.parseUnits("2400", 18));
  });

  it("lets the user repay and then withdraw freely", async function () {
    await lending.connect(alice).borrow(ethers.parseUnits("1000", 18));
    await debt.connect(alice).approve(await lending.getAddress(), ethers.MaxUint256);
    await lending.connect(alice).repay(ethers.parseUnits("1000", 18));
    expect(await lending.debtOf(alice.address)).to.equal(0n);
    await expect(lending.connect(alice).withdrawCollateral(ethers.parseUnits("1", 18)))
      .to.emit(lending, "CollateralWithdrawn");
  });
});
