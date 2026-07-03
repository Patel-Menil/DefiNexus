// Deploys and wires all 5 DeFi Nexus contracts, seeds test tokens, and writes the
// resulting addresses to frontend/src/config/deployed.json so the UI picks them up.
const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

// Real Chainlink mainnet aggregators — used only when the node forks mainnet.
const CHAINLINK = {
  ETH_USD: "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
  USDC_USD: "0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6",
};
// Fallback prices for local-only (no fork). 1e18 == $1.
const FALLBACK = {
  ETH: ethers.parseUnits("3000", 18),
  USD: ethers.parseUnits("1", 18),
};

async function main() {
  const [deployer] = await ethers.getSigners();
  // FORK=1 means the node forks mainnet. Set it on BOTH the node and this deploy.
  const isFork = process.env.FORK === "1";
  console.log("Deploying with:", deployer.address);
  console.log("Network:", network.name, isFork ? "(MAINNET FORK — real Chainlink prices)" : "(local — fallback prices)", "\n");

  // 1. Underlying asset (mock stablecoin) --------------------------------
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  const asset = await MockERC20.deploy("DeFi Nexus USD", "dnUSD", 18);
  await asset.waitForDeployment();
  const assetAddr = await asset.getAddress();
  console.log("MockERC20 (dnUSD):     ", assetAddr);

  // 2. Registry ----------------------------------------------------------
  const Registry = await ethers.getContractFactory("DeFiNexusRegistry");
  const registry = await Registry.deploy(deployer.address);
  await registry.waitForDeployment();
  console.log("DeFiNexusRegistry:     ", await registry.getAddress());

  // 3. Config ------------------------------------------------------------
  const Config = await ethers.getContractFactory("DeFiNexusConfig");
  const config = await Config.deploy(deployer.address);
  await config.waitForDeployment();
  console.log("DeFiNexusConfig:       ", await config.getAddress());

  // 4. Risk Oracle -------------------------------------------------------
  const RiskOracle = await ethers.getContractFactory("RiskOracle");
  const oracle = await RiskOracle.deploy(deployer.address);
  await oracle.waitForDeployment();
  console.log("RiskOracle:            ", await oracle.getAddress());

  // 5. Vault (ERC-4626) --------------------------------------------------
  const Vault = await ethers.getContractFactory("DeFiNexusVault");
  const vault = await Vault.deploy(assetAddr, "DeFi Nexus Vault", "nxUSD");
  await vault.waitForDeployment();
  const vaultAddr = await vault.getAddress();
  console.log("DeFiNexusVault:        ", vaultAddr);

  // 6. Strategy ----------------------------------------------------------
  const Strategy = await ethers.getContractFactory("MockStrategy");
  const strategy = await Strategy.deploy(vaultAddr, assetAddr, deployer.address);
  await strategy.waitForDeployment();
  const strategyAddr = await strategy.getAddress();
  console.log("MockStrategy:          ", strategyAddr);

  // 7. Collateral token (mock ETH) --------------------------------------
  const collateral = await MockERC20.deploy("DeFi Nexus ETH", "dnETH", 18);
  await collateral.waitForDeployment();
  const collateralAddr = await collateral.getAddress();
  console.log("MockERC20 (dnETH):     ", collateralAddr);

  // 8. Price Oracle ------------------------------------------------------
  const PriceOracle = await ethers.getContractFactory("PriceOracle");
  const priceOracle = await PriceOracle.deploy(deployer.address);
  await priceOracle.waitForDeployment();
  const priceOracleAddr = await priceOracle.getAddress();
  console.log("PriceOracle:           ", priceOracleAddr);

  // 9. Lending market (dnETH collateral -> borrow dnUSD) -----------------
  const Lending = await ethers.getContractFactory("DeFiNexusLending");
  const lending = await Lending.deploy(
    collateralAddr,        // collateral = dnETH
    assetAddr,             // debt = dnUSD
    priceOracleAddr,
    await config.getAddress()
  );
  await lending.waitForDeployment();
  const lendingAddr = await lending.getAddress();
  console.log("DeFiNexusLending:      ", lendingAddr);

  // --- Wire everything together ----------------------------------------
  await (await vault.setStrategy(strategyAddr)).wait();
  await (await registry.registerProtocol("nexus-vault", "DeFi Nexus Vault", vaultAddr)).wait();
  await (await registry.registerProtocol("nexus-lending", "DeFi Nexus Lending", lendingAddr)).wait();
  await (await registry.setStrategyWhitelist(strategyAddr, true)).wait();
  await (await oracle.updateRiskScore(vaultAddr, 82)).wait();
  await (await oracle.updateRiskScore(lendingAddr, 74)).wait();

  // --- Wire prices: REAL Chainlink on a fork, fixed fallback otherwise --
  if (isFork) {
    // dnETH priced by the live mainnet ETH/USD feed; dnUSD by USDC/USD.
    await (await priceOracle.setFeed(collateralAddr, CHAINLINK.ETH_USD, 86400)).wait();
    await (await priceOracle.setFeed(assetAddr, CHAINLINK.USDC_USD, 86400)).wait();
    const ethPx = await priceOracle.getPrice(collateralAddr);
    console.log(`\n🌍 Live Chainlink ETH/USD: $${ethers.formatUnits(ethPx, 18)}`);
  } else {
    await (await priceOracle.setFallbackPrice(collateralAddr, FALLBACK.ETH)).wait();
    await (await priceOracle.setFallbackPrice(assetAddr, FALLBACK.USD)).wait();
    console.log("\n💡 Local fallback prices: dnETH=$3000, dnUSD=$1 (set FORK=1 for real prices)");
  }

  // --- Seed the deployer with test tokens ------------------------------
  const seed = ethers.parseUnits("100000", 18);
  await (await asset.mint(deployer.address, seed)).wait();
  await (await collateral.mint(deployer.address, ethers.parseUnits("1000", 18))).wait();
  console.log("Minted 100,000 dnUSD + 1,000 dnETH to deployer.");

  // --- Seed the lending market with dnUSD liquidity to borrow ----------
  const liquidity = ethers.parseUnits("50000", 18);
  await (await asset.mint(deployer.address, liquidity)).wait();
  await (await asset.transfer(lendingAddr, liquidity)).wait();
  console.log("Seeded lending market with 50,000 dnUSD borrow liquidity.");

  // --- Export addresses to the frontend --------------------------------
  const out = {
    network: network.name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    forked: isFork,
    contracts: {
      MockERC20: assetAddr,
      MockCollateral: collateralAddr,
      DeFiNexusRegistry: await registry.getAddress(),
      DeFiNexusConfig: await config.getAddress(),
      RiskOracle: await oracle.getAddress(),
      PriceOracle: priceOracleAddr,
      DeFiNexusVault: vaultAddr,
      MockStrategy: strategyAddr,
      DeFiNexusLending: lendingAddr,
    },
  };

  const target = path.join(__dirname, "..", "..", "frontend", "src", "config", "deployed.json");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(out, null, 2));
  console.log("\n✅ Wrote addresses to frontend/src/config/deployed.json");
  console.log("\nDone. Start the frontend with:  cd ../frontend && npm run dev");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
