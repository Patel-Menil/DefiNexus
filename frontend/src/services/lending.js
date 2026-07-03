// On-chain lending service — talks to DeFiNexusLending.
// Borrow / withdraw are gated by the liquidation threshold IN THE CONTRACT:
// an unsafe transaction reverts on-chain (MetaMask shows it will fail).
import {
  lending, erc20, config, priceOracle, contracts,
  isLendingDeployed, formatUnits, parseUnits,
} from "../lib/eth";

const DECIMALS = 18;
const WAD = 1e18;

export { isLendingDeployed };

// Human-friendly decode of the custom revert so the UI can explain WHY a tx failed.
export function decodeLendingError(err) {
  const msg = (err?.info?.error?.message || err?.shortMessage || err?.message || "").toString();
  if (/HealthFactorTooLow/i.test(msg))
    return "Blocked on-chain: this would push your health factor below the liquidation threshold.";
  if (/InsufficientLiquidity/i.test(msg)) return "Not enough dnUSD liquidity in the market to borrow.";
  if (/InsufficientCollateral/i.test(msg)) return "You don't have that much collateral deposited.";
  if (/NoDebt/i.test(msg)) return "You have no outstanding debt to repay.";
  if (/ZeroAmount/i.test(msg)) return "Amount must be greater than zero.";
  if (/user rejected|ACTION_REJECTED/i.test(msg)) return "Transaction rejected in MetaMask.";
  return msg || "Transaction failed.";
}

export async function getLendingInfo(address) {
  if (!isLendingDeployed) throw new Error("Lending market not deployed. Re-run the deploy script.");
  const l = await lending(false);
  const [collAddr, debtAddr] = await Promise.all([l.collateralToken(), l.debtToken()]);
  const collateral = await erc20(collAddr, false);
  const debt = await erc20(debtAddr, false);

  const [
    collSymbol, debtSymbol,
    collDeposited, debtOwed,
    collWallet, debtWallet,
    collAllow,
    thresholdBps, totalDebt, hf, maxBorrow,
  ] = await Promise.all([
    collateral.symbol(), debt.symbol(),
    address ? l.collateralOf(address) : Promise.resolve(0n),
    address ? l.debtOf(address) : Promise.resolve(0n),
    address ? collateral.balanceOf(address) : Promise.resolve(0n),
    address ? debt.balanceOf(address) : Promise.resolve(0n),
    address ? collateral.allowance(address, contracts.DeFiNexusLending) : Promise.resolve(0n),
    l.liquidationThresholdBps(),
    l.totalDebt(),
    address ? l.healthFactor(address) : Promise.resolve(0n),
    address ? l.maxBorrowable(address) : Promise.resolve(0n),
  ]);

  // Live USD prices (real Chainlink when the node is forked).
  let collPrice = 0, debtPrice = 0;
  try {
    const po = await priceOracle();
    collPrice = Number(formatUnits(await po.getPrice(collAddr), 18));
    debtPrice = Number(formatUnits(await po.getPrice(debtAddr), 18));
  } catch (_) {}

  const hfNum = hf >= (2n ** 255n) ? Infinity : Number(formatUnits(hf, 18));

  return {
    collateralSymbol: collSymbol,
    debtSymbol,
    collateralDeposited: Number(formatUnits(collDeposited, DECIMALS)),
    debtOwed: Number(formatUnits(debtOwed, DECIMALS)),
    collateralWallet: Number(formatUnits(collWallet, DECIMALS)),
    debtWallet: Number(formatUnits(debtWallet, DECIMALS)),
    collateralAllowance: Number(formatUnits(collAllow, DECIMALS)),
    liquidationThresholdPct: Number(thresholdBps) / 100,
    marketDebt: Number(formatUnits(totalDebt, DECIMALS)),
    healthFactor: hfNum,
    maxBorrowable: Number(formatUnits(maxBorrow, DECIMALS)),
    collateralPrice: collPrice,
    debtPrice,
    collateralValueUSD: Number(formatUnits(collDeposited, DECIMALS)) * collPrice,
    debtValueUSD: Number(formatUnits(debtOwed, DECIMALS)) * debtPrice,
  };
}

export async function approveCollateral(amount) {
  const l = await lending(false);
  const collAddr = await l.collateralToken();
  const token = await erc20(collAddr, true);
  const tx = await token.approve(contracts.DeFiNexusLending, parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

export async function approveDebt(amount) {
  const l = await lending(false);
  const debtAddr = await l.debtToken();
  const token = await erc20(debtAddr, true);
  const tx = await token.approve(contracts.DeFiNexusLending, parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

export async function depositCollateral(amount) {
  const l = await lending(true);
  const tx = await l.depositCollateral(parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

export async function borrow(amount) {
  const l = await lending(true);
  const tx = await l.borrow(parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

export async function repay(amount) {
  const l = await lending(true);
  const tx = await l.repay(parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

export async function withdrawCollateral(amount) {
  const l = await lending(true);
  const tx = await l.withdrawCollateral(parseUnits(String(amount), DECIMALS));
  return tx.wait();
}

// Client-side preview of the resulting health factor BEFORE sending a tx, so we can
// warn the user (and disable the button) exactly like the contract will.
export function simulateHealthFactor(info, { addCollateral = 0, addBorrow = 0, removeCollateral = 0, repayDebt = 0 }) {
  const coll = Math.max(0, info.collateralDeposited + addCollateral - removeCollateral);
  const debt = Math.max(0, info.debtOwed + addBorrow - repayDebt);
  const collUSD = coll * info.collateralPrice;
  const debtUSD = debt * info.debtPrice;
  if (debtUSD === 0) return Infinity;
  return (collUSD * (info.liquidationThresholdPct / 100)) / debtUSD;
}
