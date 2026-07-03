// On-chain vault service — talks to the deployed ERC-4626 DeFiNexusVault.
import { vault, erc20, riskOracle, contracts, isDeployed, formatUnits, parseUnits } from "../lib/eth";

const DECIMALS = 18;

export { isDeployed };

export async function getVaultInfo(address) {
  if (!isDeployed) throw new Error("Contracts not deployed. Run the deploy script first.");
  const v = await vault(false);
  const assetAddr = await v.asset();
  const token = await erc20(assetAddr, false);

  const [symbol, totalAssets, shares, walletBal, allowance] = await Promise.all([
    token.symbol(),
    v.totalAssets(),
    address ? v.balanceOf(address) : Promise.resolve(0n),
    address ? token.balanceOf(address) : Promise.resolve(0n),
    address ? token.allowance(address, contracts.DeFiNexusVault) : Promise.resolve(0n),
  ]);

  let userAssets = 0n;
  if (shares > 0n) userAssets = await v.convertToAssets(shares);

  let risk = 0;
  try {
    const o = await riskOracle();
    risk = Number(await o.getRiskScore(contracts.DeFiNexusVault));
  } catch (_) {}

  return {
    assetSymbol: symbol,
    assetAddress: assetAddr,
    totalAssets: Number(formatUnits(totalAssets, DECIMALS)),
    shares: Number(formatUnits(shares, DECIMALS)),
    userAssets: Number(formatUnits(userAssets, DECIMALS)),
    walletBalance: Number(formatUnits(walletBal, DECIMALS)),
    allowance: Number(formatUnits(allowance, DECIMALS)),
    riskScore: risk,
  };
}

export async function faucet() {
  const v = await vault(false);
  const assetAddr = await v.asset();
  const token = await erc20(assetAddr, true);
  const tx = await token.faucet();
  return tx.wait();
}

export async function approve(amount) {
  const v = await vault(false);
  const assetAddr = await v.asset();
  const token = await erc20(assetAddr, true);
  const tx = await token.approve(contracts.DeFiNexusVault, parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

export async function deposit(amount, receiver) {
  const v = await vault(true);
  const tx = await v.deposit(parseUnits(String(amount), DECIMALS), receiver);
  return tx.wait();
}

export async function withdraw(amount, receiver, owner) {
  const v = await vault(true);
  const tx = await v.withdraw(parseUnits(String(amount), DECIMALS), receiver, owner);
  return tx.wait();
}
