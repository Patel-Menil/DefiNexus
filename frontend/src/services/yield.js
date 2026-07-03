// Yield discovery & ranking service (blueprint §5 /yields, §3 yield module).
import { YIELD_OPPORTUNITIES } from "../data/mock";

export function getYields({ filters = {}, sortBy = "apy", selectedChains = [], selectedProtocols = [] } = {}) {
  let list = [...YIELD_OPPORTUNITIES];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (y) => y.protocol.toLowerCase().includes(q) || y.token.toLowerCase().includes(q)
    );
  }
  if (filters.minApy) list = list.filter((y) => y.apy >= Number(filters.minApy));
  if (filters.maxRisk != null) list = list.filter((y) => y.riskScore >= 100 - Number(filters.maxRisk));
  if (selectedChains.length) list = list.filter((y) => selectedChains.includes(y.chainId));
  if (selectedProtocols.length) list = list.filter((y) => selectedProtocols.includes(y.protocol));

  const cmp = {
    apy: (a, b) => b.apy - a.apy,
    tvl: (a, b) => b.tvl - a.tvl,
    risk: (a, b) => b.riskScore - a.riskScore,
  }[sortBy] || ((a, b) => b.apy - a.apy);

  return list.sort(cmp);
}

// Risk-adjusted top opportunities (APY weighted by safety).
export function getTopYields(n = 10) {
  return [...YIELD_OPPORTUNITIES]
    .map((y) => ({ ...y, riskAdjApy: y.apy * (y.riskScore / 100) }))
    .sort((a, b) => b.riskAdjApy - a.riskAdjApy)
    .slice(0, n);
}
