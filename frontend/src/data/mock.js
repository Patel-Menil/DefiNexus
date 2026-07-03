// Deterministic mock dataset that stands in for the blueprint's indexer/DB (§4).
// Everything here is free & local — no external API calls.

export const PROTOCOLS = [
  { id: "aave-v3", name: "Aave v3", chainIds: [11155111, 421614, 84532, 80002, 11155420], tvl: 12_400_000_000, auditStatus: "audited", riskScore: 88, logo: "🅰️" },
  { id: "compound", name: "Compound", chainIds: [11155111], tvl: 2_100_000_000, auditStatus: "audited", riskScore: 84, logo: "🟢" },
  { id: "morpho", name: "Morpho", chainIds: [84532, 80002], tvl: 1_800_000_000, auditStatus: "audited", riskScore: 79, logo: "🦋" },
  { id: "venus", name: "Venus", chainIds: [11155111], tvl: 950_000_000, auditStatus: "audited", riskScore: 71, logo: "🪐" },
  { id: "spark", name: "Spark", chainIds: [11155111], tvl: 3_200_000_000, auditStatus: "audited", riskScore: 82, logo: "✨" },
  { id: "nexus-vault", name: "DeFi Nexus Vault", chainIds: [31337], tvl: 0, auditStatus: "unaudited", riskScore: 82, logo: "🔷" },
];

export const TOKENS = [
  { symbol: "USDC", decimals: 6, price: 1.0, icon: "💵" },
  { symbol: "USDT", decimals: 6, price: 1.0, icon: "💵" },
  { symbol: "DAI", decimals: 18, price: 1.0, icon: "🟡" },
  { symbol: "WETH", decimals: 18, price: 3120.0, icon: "💠" },
  { symbol: "WBTC", decimals: 8, price: 62400.0, icon: "🟠" },
  { symbol: "dnUSD", decimals: 18, price: 1.0, icon: "🔷" },
  { symbol: "dnETH", decimals: 18, price: 3120.0, icon: "🔶" },
];

export const YIELD_OPPORTUNITIES = [
  { id: "y1", protocol: "Aave v3", token: "USDC", chainId: 11155111, apy: 5.42, apyBase: 4.1, apyReward: 1.32, tvl: 890_000_000, riskScore: 88 },
  { id: "y2", protocol: "Aave v3", token: "WETH", chainId: 84532, apy: 3.18, apyBase: 3.18, apyReward: 0, tvl: 420_000_000, riskScore: 86 },
  { id: "y3", protocol: "Compound", token: "DAI", chainId: 11155111, apy: 6.05, apyBase: 5.2, apyReward: 0.85, tvl: 210_000_000, riskScore: 84 },
  { id: "y4", protocol: "Morpho", token: "USDT", chainId: 80002, apy: 8.71, apyBase: 6.9, apyReward: 1.81, tvl: 180_000_000, riskScore: 79 },
  { id: "y5", protocol: "Spark", token: "DAI", chainId: 11155111, apy: 7.25, apyBase: 7.25, apyReward: 0, tvl: 320_000_000, riskScore: 82 },
  { id: "y6", protocol: "Venus", token: "USDC", chainId: 11155111, apy: 9.94, apyBase: 7.0, apyReward: 2.94, tvl: 95_000_000, riskScore: 71 },
  { id: "y7", protocol: "Morpho", token: "WETH", chainId: 84532, apy: 4.02, apyBase: 4.02, apyReward: 0, tvl: 140_000_000, riskScore: 79 },
  { id: "y8", protocol: "Aave v3", token: "WBTC", chainId: 421614, apy: 2.15, apyBase: 2.15, apyReward: 0, tvl: 260_000_000, riskScore: 88 },
];

// Sample holdings for a demo portfolio (used when wallet has no on-chain positions yet).
export const SAMPLE_HOLDINGS = [
  { token: "USDC", amount: 5200, protocol: "Aave v3", apy: 5.42 },
  { token: "WETH", amount: 1.8, protocol: "Morpho", apy: 4.02 },
  { token: "DAI", amount: 3100, protocol: "Spark", apy: 7.25 },
  { token: "WBTC", amount: 0.05, protocol: "Aave v3", apy: 2.15 },
];

export const SAMPLE_LENDING = {
  supplied: 8300,
  borrowed: 3100,
  healthFactor: 1.84,
  ltv: 37.3,
  liqThreshold: 80,
};

// 30-day portfolio value history (deterministic pseudo-walk).
export function portfolioHistory(days = 30, start = 14200) {
  const out = [];
  let v = start;
  for (let i = days; i >= 0; i--) {
    // deterministic wobble
    const wobble = Math.sin(i * 1.3) * 180 + Math.cos(i * 0.7) * 90;
    v = Math.max(0, start - i * 45 + wobble);
    out.push({ day: `D-${i}`, value: Math.round(v) });
  }
  return out;
}

export function tokenPrice(symbol) {
  return TOKENS.find((t) => t.symbol === symbol)?.price ?? 0;
}