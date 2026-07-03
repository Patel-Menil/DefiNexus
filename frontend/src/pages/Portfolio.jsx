import React, { useMemo } from "react";
import { Card, StatCard, Badge, fmtUsd, fmtNum } from "../components/ui";
import { PerformanceArea, AllocationPie, PIE_COLORS } from "../components/Charts";
import { getPortfolio } from "../services/portfolio";
import { useLivePosition } from "../hooks/useLivePosition";

export default function Portfolio() {
  const { holding } = useLivePosition();
  const p = useMemo(() => getPortfolio(holding ? [holding] : []), [holding]);

  return (
    <div>
      <div className="spread">
        <div>
          <h2>Portfolio</h2>
          <p style={{ margin: 0 }}>Holdings, allocation and performance across all connected positions.</p>
        </div>
        {holding && <Badge tone="primary">🔗 Includes your on-chain vault deposit</Badge>}
      </div>

      <div className="grid cols-4 mt">
        <StatCard label="Total Value" value={fmtUsd(p.totalValue)} />
        <StatCard label="30d PnL" value={fmtUsd(p.pnl)} delta={`${p.pnlPct.toFixed(2)}%`}
          deltaDir={p.pnl >= 0 ? "up" : "down"} />
        <StatCard label="Blended APY" value={`${p.weightedApy.toFixed(2)}%`} />
        <StatCard label="Est. Yearly Yield" value={fmtUsd(p.estYearlyYield)} />
      </div>

      <div className="grid mt" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <Card title="Performance (30d)"><PerformanceArea data={p.history} height={260} /></Card>
        <Card title="Allocation">
          <AllocationPie data={p.allocations} />
          <div className="mt">
            {p.allocations.map((a, i) => (
              <div className="spread" key={a.name} style={{ padding: "3px 0" }}>
                <span className="row gap-sm" style={{ alignItems: "center" }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {a.name}
                </span>
                <span className="mono muted">{a.pct.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Holdings" style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr><th>Asset</th><th>Protocol</th><th>Amount</th><th>Price</th><th>Value</th><th>APY</th></tr>
          </thead>
          <tbody>
            {p.holdings.map((h) => (
              <tr key={h.token}>
                <td><strong>{h.token}</strong></td>
                <td className="muted">{h.protocol}</td>
                <td className="mono">{fmtNum(h.amount, 4)}</td>
                <td className="mono">{fmtUsd(h.price)}</td>
                <td className="mono">{fmtUsd(h.usdValue)}</td>
                <td><Badge tone="green">{h.apy}%</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
