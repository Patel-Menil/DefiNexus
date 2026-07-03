import React, { useMemo } from "react";
import { Card, Badge, Button, fmtCompact, riskTone } from "../components/ui";
import { ApyBar } from "../components/Charts";
import { getYields } from "../services/yield";
import { useYieldStore } from "../store/yieldStore";
import { getChain } from "../config/chains";
import { PROTOCOLS } from "../data/mock";

const CHAINS = [11155111, 421614, 84532, 80002, 11155420];

export default function Yield() {
  const { filters, sortBy, selectedChains, selectedProtocols,
          setFilter, setSortBy, toggleChain, toggleProtocol, reset } = useYieldStore();

  const list = useMemo(
    () => getYields({ filters, sortBy, selectedChains, selectedProtocols }),
    [filters, sortBy, selectedChains, selectedProtocols]
  );

  const chartData = list.slice(0, 6).map((y) => ({ label: `${y.token}·${y.protocol.split(" ")[0]}`, apy: y.apy }));

  return (
    <div>
      <div className="spread">
        <div><h2>Yield Aggregator</h2><p style={{ margin: 0 }}>Compare risk-adjusted APYs across chains & protocols.</p></div>
        <Button variant="ghost" size="sm" onClick={reset}>Reset filters</Button>
      </div>

      <Card style={{ marginTop: 16 }}>
        <div className="grid cols-3">
          <div>
            <label className="field">Search</label>
            <input className="input" placeholder="USDC, Aave…" value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)} />
          </div>
          <div>
            <label className="field">Min APY: {filters.minApy}%</label>
            <input type="range" min="0" max="10" step="0.5" value={filters.minApy}
              style={{ width: "100%" }} onChange={(e) => setFilter("minApy", e.target.value)} />
          </div>
          <div>
            <label className="field">Sort by</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="apy">Highest APY</option>
              <option value="tvl">Highest TVL</option>
              <option value="risk">Safest first</option>
            </select>
          </div>
        </div>
        <label className="field">Chains</label>
        <div className="pill-row">
          {CHAINS.map((id) => (
            <span key={id} className={`pill ${selectedChains.includes(id) ? "active" : ""}`} onClick={() => toggleChain(id)}>
              {getChain(id)?.name}
            </span>
          ))}
        </div>
        <label className="field">Protocols</label>
        <div className="pill-row">
          {PROTOCOLS.filter((p) => p.id !== "nexus-vault").map((p) => (
            <span key={p.id} className={`pill ${selectedProtocols.includes(p.name) ? "active" : ""}`} onClick={() => toggleProtocol(p.name)}>
              {p.logo} {p.name}
            </span>
          ))}
        </div>
      </Card>

      {chartData.length > 0 && (
        <Card title="APY comparison (top results)" style={{ marginTop: 16 }}>
          <ApyBar data={chartData} />
        </Card>
      )}

      <Card title={`${list.length} Opportunities`} style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr><th>Protocol</th><th>Asset</th><th>Chain</th><th>APY</th><th>Base/Reward</th><th>TVL</th><th>Risk</th><th></th></tr>
          </thead>
          <tbody>
            {list.map((y) => (
              <tr key={y.id}>
                <td><strong>{y.protocol}</strong></td>
                <td>{y.token}</td>
                <td className="muted">{getChain(y.chainId)?.name}</td>
                <td className="mono" style={{ color: "var(--green)", fontWeight: 700 }}>{y.apy}%</td>
                <td className="mono muted">{y.apyBase}% / {y.apyReward || 0}%</td>
                <td className="mono">${fmtCompact(y.tvl)}</td>
                <td><Badge tone={riskTone(y.riskScore)}>{y.riskScore}</Badge></td>
                <td><Button size="sm" variant="primary" onClick={() => alert(`Enter position: ${y.protocol} ${y.token}\n\n(Demo — on the local chain, use the Lending page to deposit into the Nexus Vault.)`)}>Enter →</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="muted center">No opportunities match your filters.</p>}
      </Card>
    </div>
  );
}
