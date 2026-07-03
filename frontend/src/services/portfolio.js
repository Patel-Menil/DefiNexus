// Portfolio aggregation service (blueprint §5 /portfolio, §3 portfolio module).
// Local implementation; swap the body for a fetch(`${VITE_API_URL}/portfolio`) later.
import { SAMPLE_HOLDINGS, tokenPrice, portfolioHistory } from "../data/mock";

export function getPortfolio(extraHoldings = []) {
  const holdings = [...SAMPLE_HOLDINGS, ...extraHoldings].map((h) => {
    const price = tokenPrice(h.token);
    const usdValue = h.amount * price;
    return { ...h, price, usdValue };
  });

  const totalValue = holdings.reduce((s, h) => s + h.usdValue, 0);

  const allocations = holdings
    .map((h) => ({
      name: h.token,
      value: h.usdValue,
      pct: totalValue ? (h.usdValue / totalValue) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);

  const weightedApy =
    totalValue > 0
      ? holdings.reduce((s, h) => s + h.apy * h.usdValue, 0) / totalValue
      : 0;

  const history = portfolioHistory(30, Math.round(totalValue) || 14200);
  const first = history[0]?.value || totalValue;
  const pnl = totalValue - first;
  const pnlPct = first ? (pnl / first) * 100 : 0;

  return {
    holdings,
    totalValue,
    allocations,
    weightedApy,
    history,
    pnl,
    pnlPct,
    estYearlyYield: (totalValue * weightedApy) / 100,
  };
}
