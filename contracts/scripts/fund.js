// Sends test ETH + dnUSD tokens from the deployer (Account #0) to any address you
// already control in MetaMask — no private key import required.
//
// Usage (PowerShell):
//   $env:FUND_ADDRESS="0xYourMetaMaskAddress"
//   npx hardhat run scripts/fund.js --network localhost
//
// Usage (macOS/Linux):
//   FUND_ADDRESS=0xYourMetaMaskAddress npx hardhat run scripts/fund.js --network localhost
const { ethers } = require("hardhat");
const deployed = require("../../frontend/src/config/deployed.json");

async function main() {
  const target = process.env.FUND_ADDRESS;
  if (!target || !ethers.isAddress(target)) {
    console.error("\n❌ Please set FUND_ADDRESS to a valid address first.");
    console.error('   PowerShell:  $env:FUND_ADDRESS="0xYourAddress"');
    console.error("   Then re-run: npx hardhat run scripts/fund.js --network localhost\n");
    process.exitCode = 1;
    return;
  }

  const [deployer] = await ethers.getSigners();
  console.log("Funding from:", deployer.address);
  console.log("Funding to:  ", target);

  // 1. Send 100 test ETH
  const ethTx = await deployer.sendTransaction({
    to: target,
    value: ethers.parseEther("100"),
  });
  await ethTx.wait();
  console.log("✅ Sent 100 ETH");

  // 2. Mint 10,000 dnUSD test tokens (needs contracts already deployed — run deploy.js first)
  const assetAddr = deployed.contracts.MockERC20;
  if (!assetAddr) {
    console.log("⚠️  No MockERC20 address found in deployed.json — run deploy.js first to also get test tokens.");
    return;
  }
  const token = await ethers.getContractAt("MockERC20", assetAddr);
  const mintTx = await token.mint(target, ethers.parseUnits("10000", 18));
  await mintTx.wait();
  console.log("✅ Minted 10,000 dnUSD");

  // 3. Mint 10 dnETH collateral (for the lending market's borrow flow)
  const collateralAddr = deployed.contracts.MockCollateral;
  if (collateralAddr) {
    const coll = await ethers.getContractAt("MockERC20", collateralAddr);
    await (await coll.mint(target, ethers.parseUnits("10", 18))).wait();
    console.log("✅ Minted 10 dnETH (collateral)");
  }

  console.log("\nDone! Refresh MetaMask / the app to see the new balances.");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
