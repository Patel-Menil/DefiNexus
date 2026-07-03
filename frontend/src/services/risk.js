// Risk engine (blueprint §10). Pure functions — 0..100 where 100 = safest.
import { PROTOCOLS, SAMPLE_LENDING } from "../data/mock";

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

// --- Asset risk: volatility + stablecoin ratio ---
function assetRisk(holdings) {
  const stableSymbols = new Set(["USDC", "USDT", "DAI", "dnUSD"]);
  const total = holdings.reduce((s, h) => s + h.usdValue, 0) || 1;
  const stableValue = holdings
    .filter((h) => stableSymbols.has(h.token))
    .reduce((s, h) => s + h.usdValue, 0);
  const stableRatio = stableValue / total;
  // more stables => safer
  return clamp(40 + stableRatio * 55);
}

// --- Protocol risk: average protocol safety of positions ---
function protocolRisk(holdings) {
  if (!holdings.length) return 100;
  const scores = holdings.map((h) => {
    const p = PROTOCOLS.find((pr) => pr.name === h.protocol);
    return p ? p.riskScore : 60;
  });
  return clamp(scores.reduce((a, b) => a + b, 0) / scores.length);
}

// --- Portfolio risk: concentration (top-3 %) + diversification ---
function portfolioRisk(holdings) {
  const total = holdings.reduce((s, h) => s + h.usdValue, 0) || 1;
  const sorted = [...holdings].sort((a, b) => b.usdValue - a.usdValue);
  const top3 = sorted.slice(0, 3).reduce((s, h) => s + h.usdValue, 0) / total;
  const uniqueProtocols = new Set(holdings.map((h) => h.protocol)).size;
  const diversificationBonus = Math.min(uniqueProtocols, 5) * 6;
  // high concentration => lower score
  return clamp(100 - top3 * 55 + diversificationBonus - 20);
}

// --- Liquidation risk: from health factor ---
function liquidationRisk(lending) {
  const hf = lending?.healthFactor ?? 999;
  if (hf >= 3) return 100;
  if (hf <= 1) return 5;
  // map 1..3 -> 5..100
  return clamp(((hf - 1) / 2) * 95 + 5);
}

export function computeRisk(portfolio, lending = SAMPLE_LENDING) {
  const holdings = portfolio?.holdings ?? [];
  const asset = Math.round(assetRisk(holdings));
  const protocol = Math.round(protocolRisk(holdings));
  const port = Math.round(portfolioRisk(holdings));
  const liquidation = Math.round(liquidationRisk(lending));

  // weighted overall
  const overall = Math.round(
    asset * 0.25 + protocol * 0.3 + port * 0.25 + liquidation * 0.2
  );

  const factors = [
    { key: "Asset Volatility", score: asset, weight: "25%", category: "asset" },
    { key: "Protocol Safety", score: protocol, weight: "30%", category: "protocol" },
    { key: "Concentration", score: port, weight: "25%", category: "portfolio" },
    { key: "Liquidation Buffer", score: liquidation, weight: "20%", category: "liquidation" },
  ];

  const warnings = [];
  if (port < 55) warnings.push("Portfolio is concentrated — top holdings dominate total value.");
  if (liquidation < 50) warnings.push(`Health factor is low (${lending.healthFactor}). Liquidation risk elevated.`);
  if (protocol < 75) warnings.push("Exposure to lower-rated protocols detected.");
  if (asset < 60) warnings.push("Low stablecoin ratio increases volatility exposure.");

  return {
    score: { overall, asset, protocol, portfolio: port, liquidation, computedAt: new Date() },
    factors,
    warnings,
  };
}

export function getRecommendations(risk) {
  const recs = [];
  const s = risk.score;
  if (s.portfolio < 60)
    recs.push({
      type: "diversify",
      severity: "medium",
      title: "Diversify across more protocols",
      description: "Your top positions make up a large share of the portfolio.",
      suggestedAction: "Spread capital across 4–5 audited protocols to reduce single-point risk.",
    });
  if (s.liquidation < 55)
    recs.push({
      type: "reduce_exposure",
      severity: "high",
      title: "Improve your health factor",
      description: "Borrowed value is close to the liquidation threshold.",
      suggestedAction: "Repay part of your debt or add collateral to push HF above 2.0.",
    });
  if (s.asset < 65)
    recs.push({
      type: "hedge",
      severity: "low",
      title: "Increase stablecoin allocation",
      description: "Volatile assets dominate; consider rotating some into stables.",
      suggestedAction: "Move ~15–20% into USDC/DAI yield to dampen drawdowns.",
    });
  if (!recs.length)
    recs.push({
      type: "rebalance",
      severity: "low",
      title: "Portfolio looks healthy",
      description: "No urgent actions. Keep monitoring APY vs risk drift.",
      suggestedAction: "Re-check weekly and harvest rewards to compound.",
    });
  return recs;
}

export function riskLabel(score) {
  if (score >= 80) return { label: "Low Risk", color: "#22c55e" };
  if (score >= 60) return { label: "Moderate", color: "#eab308" };
  if (score >= 40) return { label: "Elevated", color: "#f97316" };
  return { label: "High Risk", color: "#ef4444" };
}
