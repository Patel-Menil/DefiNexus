// AI layer (blueprint §8) — FREE, local, zero-key insight engine.
// Mirrors the blueprint pipeline: ContextBuilder -> PromptBuilder -> Generator -> Formatter.
// It is READ-ONLY: it never signs or sends a transaction.
//
// To use a real provider later, set VITE_AI_PROVIDER=openai and VITE_AI_KEY=... and
// implement the fetch in `callProvider()`. The default engine needs neither.

import { getRecommendations, riskLabel } from "./risk";

const fmtUsd = (n) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// ---- ContextBuilder ----
function buildContext({ portfolio, risk, yields }) {
  return {
    totalValue: portfolio?.totalValue ?? 0,
    weightedApy: portfolio?.weightedApy ?? 0,
    pnlPct: portfolio?.pnlPct ?? 0,
    holdings: portfolio?.holdings ?? [],
    allocations: portfolio?.allocations ?? [],
    risk: risk?.score,
    warnings: risk?.warnings ?? [],
    topYield: (yields || [])[0],
  };
}

// ---- Local generators (one per insight type) ----
function portfolioAnalysis(ctx) {
  const rl = riskLabel(ctx.risk?.overall ?? 0);
  const top = ctx.allocations[0];
  const bullets = [
    `Total value ${fmtUsd(ctx.totalValue)} earning a blended ${ctx.weightedApy.toFixed(2)}% APY (~${fmtUsd((ctx.totalValue * ctx.weightedApy) / 100)}/yr).`,
    `30-day performance: ${ctx.pnlPct >= 0 ? "+" : ""}${ctx.pnlPct.toFixed(2)}%.`,
    top ? `Largest allocation: ${top.name} at ${top.pct.toFixed(1)}% of the book.` : "No holdings detected.",
    `Overall risk rated ${rl.label} (${ctx.risk?.overall ?? "?"} /100).`,
  ];
  return {
    summary: `Your portfolio is ${fmtUsd(ctx.totalValue)} with a ${rl.label.toLowerCase()} risk profile and a ${ctx.weightedApy.toFixed(2)}% blended yield.`,
    bullets,
    severity: ctx.risk?.overall >= 70 ? "low" : ctx.risk?.overall >= 50 ? "medium" : "high",
    actionItems: getRecommendations({ score: ctx.risk }).map((r) => r.suggestedAction).slice(0, 3),
  };
}

function yieldSuggestion(ctx) {
  const t = ctx.topYield;
  const bullets = t
    ? [
        `Highest risk-adjusted opportunity: ${t.protocol} ${t.token} at ${t.apy}% APY (risk ${t.riskScore}/100).`,
        `That is ${(t.apy - ctx.weightedApy).toFixed(2)}% above your current blended APY.`,
        `TVL ${fmtUsd(t.tvl)} — deep enough liquidity for the position size.`,
      ]
    : ["No opportunities available right now."];
  return {
    summary: t
      ? `Rotating idle stables into ${t.protocol} (${t.token}) could lift your yield by ~${Math.max(0, t.apy - ctx.weightedApy).toFixed(2)}%.`
      : "No yield suggestions available.",
    bullets,
    severity: "low",
    actionItems: t
      ? [`Consider allocating 10–20% into ${t.protocol} ${t.token}.`, "Keep at least 30% in blue-chip stables."]
      : [],
  };
}

function riskWarning(ctx) {
  const warnings = ctx.warnings.length ? ctx.warnings : ["No critical risks detected in the current book."];
  return {
    summary:
      ctx.warnings.length > 0
        ? `${ctx.warnings.length} risk signal(s) need attention.`
        : "No critical risks detected.",
    bullets: warnings,
    severity: ctx.warnings.length >= 2 ? "high" : ctx.warnings.length === 1 ? "medium" : "low",
    actionItems: getRecommendations({ score: ctx.risk }).map((r) => r.title),
  };
}

function scenario(ctx) {
  const drop = 0.2; // -20% market
  const volatileValue = ctx.holdings
    .filter((h) => !["USDC", "USDT", "DAI", "dnUSD"].includes(h.token))
    .reduce((s, h) => s + h.usdValue, 0);
  const impact = volatileValue * drop;
  return {
    summary: `In a -20% market shock, your portfolio would lose roughly ${fmtUsd(impact)} (${((impact / (ctx.totalValue || 1)) * 100).toFixed(1)}%).`,
    bullets: [
      `Volatile exposure: ${fmtUsd(volatileValue)}.`,
      `Stable buffer cushions the rest of the book.`,
      `A health-factor breach would begin if collateral falls below the liquidation threshold.`,
    ],
    severity: impact / (ctx.totalValue || 1) > 0.15 ? "high" : "medium",
    actionItems: ["Raise stablecoin ratio before high-volatility events.", "Keep health factor > 2.0 as a shock absorber."],
  };
}

const GENERATORS = {
  portfolio_analysis: portfolioAnalysis,
  yield_suggestion: yieldSuggestion,
  risk_warning: riskWarning,
  scenario,
};

// Optional real-provider hook (disabled unless env configured).
async function callProvider(/* type, ctx */) {
  const provider = import.meta.env.VITE_AI_PROVIDER;
  if (!provider) return null; // stay local & free
  // Example seam — implement your own fetch to a paid/free API here.
  return null;
}

// ---- Public API ----
export async function generateInsight(type, data) {
  const ctx = buildContext(data);
  const remote = await callProvider(type, ctx);
  const gen = GENERATORS[type] || portfolioAnalysis;
  const result = remote || gen(ctx);
  return {
    type,
    ...result,
    model: import.meta.env.VITE_AI_PROVIDER ? `remote:${import.meta.env.VITE_AI_PROVIDER}` : "nexus-local-v1",
    createdAt: new Date(),
  };
}

export const INSIGHT_TYPES = [
  { key: "portfolio_analysis", label: "Portfolio Analysis", icon: "📊" },
  { key: "yield_suggestion", label: "Yield Suggestion", icon: "🌾" },
  { key: "risk_warning", label: "Risk Warning", icon: "⚠️" },
  { key: "scenario", label: "Scenario Report", icon: "🔮" },
];
