const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DeFi Nexus", function () {
  let asset, registry, config, oracle, vault, strategy;
  let owner, alice, guardian;

  beforeEach(async function () {
    [owner, alice, guardian] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    asset = await MockERC20.deploy("DeFi Nexus USD", "dnUSD", 18);

    const Registry = await ethers.getContractFactory("DeFiNexusRegistry");
    registry = await Registry.deploy(owner.address);

    const Config = await ethers.getContractFactory("DeFiNexusConfig");
    config = await Config.deploy(owner.address);

    const RiskOracle = await ethers.getContractFactory("RiskOracle");
    oracle = await RiskOracle.deploy(owner.address);

    const Vault = await ethers.getContractFactory("DeFiNexusVault");
    vault = await Vault.deploy(await asset.getAddress(), "DeFi Nexus Vault", "nxUSD");

    const Strategy = await ethers.getContractFactory("MockStrategy");
    strategy = await Strategy.deploy(await vault.getAddress(), await asset.getAddress(), guardian.address);

    // seed alice
    await asset.mint(alice.address, ethers.parseUnits("1000", 18));
  });

  describe("Vault (ERC-4626)", function () {
    it("mints shares 1:1 on first deposit and lets you withdraw", async function () {
      const amount = ethers.parseUnits("100", 18);
      await asset.connect(alice).approve(await vault.getAddress(), amount);
      await vault.connect(alice).deposit(amount, alice.address);

      expect(await vault.balanceOf(alice.address)).to.equal(amount);
      expect(await vault.totalAssets()).to.equal(amount);

      await vault.connect(alice).withdraw(amount, alice.address, alice.address);
      expect(await vault.balanceOf(alice.address)).to.equal(0n);
      expect(await asset.balanceOf(alice.address)).to.equal(ethers.parseUnits("1000", 18));
    });

    it("only owner can set the strategy", async function () {
      await expect(
        vault.connect(alice).setStrategy(await strategy.getAddress())
      ).to.be.reverted;
      await vault.setStrategy(await strategy.getAddress());
      expect(await vault.strategy()).to.equal(await strategy.getAddress());
    });
  });

  describe("Registry", function () {
    it("registers a protocol and rejects duplicates", async function () {
      await registry.registerProtocol("aave-v3", "Aave v3", alice.address);
      await expect(
        registry.registerProtocol("aave-v3", "Aave v3", alice.address)
      ).to.be.revertedWithCustomError(registry, "ProtocolAlreadyExists");
    });

    it("blocks non-admin registration", async function () {
      await expect(
        registry.connect(alice).registerProtocol("x", "X", alice.address)
      ).to.be.reverted;
    });
  });

  describe("RiskOracle", function () {
    it("stores and reads a score, rejecting out-of-range", async function () {
      await oracle.updateRiskScore(await vault.getAddress(), 77);
      expect(await oracle.getRiskScore(await vault.getAddress())).to.equal(77n);
      await expect(
        oracle.updateRiskScore(await vault.getAddress(), 101)
      ).to.be.revertedWithCustomError(oracle, "ScoreOutOfRange");
    });
  });

  describe("Config timelock", function () {
    it("queues and rejects premature execution of liquidation threshold", async function () {
      await config.queueLiquidationThreshold(7500);
      await expect(config.executeLiquidationThreshold()).to.be.revertedWithCustomError(
        config,
        "TimelockNotReady"
      );
    });
  });
});
