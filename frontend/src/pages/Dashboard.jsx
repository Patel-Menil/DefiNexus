import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, StatCard, Badge, Button, RiskGauge, fmtUsd, fmtNum, riskTone } from "../components/ui";
import { PerformanceArea } from "../components/Charts";
import { getPortfolio } from "../services/portfolio";
import { getTopYields } from "../services/yield";
import { computeRisk, riskLabel } from "../services/risk";
import { getActivity } from "../lib/activity";
import { useWalletStore } from "../store/walletStore";
import { useLivePosition } from "../hooks/useLivePosition";

export default function Dashboard() {
  const { isConnected } = useWalletStore();
  const { holding } = useLivePosition();
  const portfolio = useMemo(() => getPortfolio(holding ? [holding] : []), [holding]);
  const risk = useMemo(() => computeRisk(portfolio), [portfolio]);
  const topYields = useMemo(() => getTopYields(5), []);
  const activity = getActivity().slice(0, 5);
  const rl = riskLabel(risk.score.overall);

  return (
    <div>
      <div className="spread">
        <div>
          <h2>Dashboard</h2>
          <p style={{ margin: 0 }}>Your multi-chain DeFi command center.</p>
        </div>
        {!isConnected && <Badge tone="yellow">Demo data — connect wallet for live vault</Badge>}
        {isConnected && holding && <Badge tone="primary">🔗 Live vault position included</Badge>}
      </div>

      {/* Stat row */}
      <div className="grid cols-4 mt">
        <StatCard label="Portfolio Value" value={fmtUsd(portfolio.totalValue)}
          delta={`${portfolio.pnlPct.toFixed(2)}% (30d)`} deltaDir={portfolio.pnl >= 0 ? "up" : "down"} />
        <StatCard label="Blended APY" value={`${portfolio.weightedApy.toFixed(2)}%`}
          sub={`≈ ${fmtUsd(portfolio.estYearlyYield)} / yr`} />
        <StatCard label="Risk Score" value={`${risk.score.overall}/100`} sub={rl.label} />
        <StatCard label="Active Positions" value={portfolio.holdings.length}
          sub={`${new Set(portfolio.holdings.map((h) => h.protocol)).size} protocols`} />
      </div>

      <div className="grid cols-3 mt" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <Card title="Portfolio Performance (30d)">
          <PerformanceArea data={portfolio.history} />
        </Card>
        <Card title="Overall Risk">
          <div style={{ display: "grid", placeItems: "center", padding: "8px 0" }}>
            <RiskGauge score={risk.score.overall} />
            <Badge tone={riskTone(risk.score.overall)} >{rl.label}</Badge>
          </div>
          <Link to="/risk"><Button variant="ghost" full>View Risk Center →</Button></Link>
        </Card>
      </div>

      <div className="grid cols-2 mt">
        <Card title="Top Risk-Adjusted Yields" right={<Link to="/yield" className="badge primary">See all</Link>}>
          <table>
            <thead>
              <tr><th>Protocol</th><th>Asset</th><th>APY</th><th>Risk</th></tr>
            </thead>
            <tbody>
              {topYields.map((y) => (
                <tr key={y.id}>
                  <td>{y.protocol}</td>
                  <td>{y.token}</td>
                  <td className="mono" style={{ color: "var(--green)" }}>{y.apy}%</td>
                  <td><Badge tone={riskTone(y.riskScore)}>{y.riskScore}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Recent Activity" right={<Link to="/activity" className="badge primary">History</Link>}>
          {activity.length === 0 ? (
            <p className="muted">No transactions yet. Try a deposit on the Lending page.</p>
          ) : (
            <table>
              <tbody>
                {activity.map((a) => (
                  <tr key={a.id}>
                    <td>{a.type}</td>
                    <td className="muted">{a.detail}</td>
                    <td className="mono">{a.amount ? fmtNum(a.amount) : ""}</td>
                    <td><Badge tone="green">{a.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  );
}
