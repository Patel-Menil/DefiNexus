import React, { useMemo } from "react";
import { Card, Badge, RiskGauge, riskTone, severityTone } from "../components/ui";
import { getPortfolio } from "../services/portfolio";
import { computeRisk, getRecommendations, riskLabel } from "../services/risk";
import { useLivePosition } from "../hooks/useLivePosition";

function Heat({ score }) {
  const tone = riskTone(score);
  const bg = { green: "rgba(34,197,94,.18)", yellow: "rgba(234,179,8,.18)", orange: "rgba(249,115,22,.18)", red: "rgba(239,68,68,.18)" }[tone];
  const col = { green: "#22c55e", yellow: "#eab308", orange: "#f97316", red: "#ef4444" }[tone];
  return (
    <div style={{ background: bg, border: `1px solid ${col}55`, borderRadius: 10, padding: "14px 12px", textAlign: "center" }}>
      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: col }}>{score}</div>
    </div>
  );
}

export default function Risk() {
  const { holding } = useLivePosition();
  const portfolio = useMemo(() => getPortfolio(holding ? [holding] : []), [holding]);
  const risk = useMemo(() => computeRisk(portfolio), [portfolio]);
  const recs = useMemo(() => getRecommendations(risk), [risk]);
  const rl = riskLabel(risk.score.overall);
  const s = risk.score;

  return (
    <div>
      <div className="spread">
        <div>
          <h2>Risk Center</h2>
          <p style={{ margin: 0 }}>Four-factor risk model (asset · protocol · portfolio · liquidation), scored 0–100.</p>
        </div>
        {holding && <Badge tone="primary">🔗 Includes your on-chain vault deposit</Badge>}
      </div>

      <div className="grid mt" style={{ gridTemplateColumns: "1fr 2fr" }}>
        <Card title="Overall Risk">
          <div style={{ display: "grid", placeItems: "center", padding: "10px 0" }}>
            <RiskGauge score={s.overall} />
            <Badge tone={riskTone(s.overall)}>{rl.label}</Badge>
          </div>
        </Card>

        <Card title="Risk Heatmap">
          <div className="grid cols-4">
            {[
              ["Asset", s.asset], ["Protocol", s.protocol],
              ["Portfolio", s.portfolio], ["Liquidation", s.liquidation],
            ].map(([label, score]) => (
              <div key={label}>
                <Heat score={score} />
                <div className="center muted" style={{ fontSize: ".8rem", marginTop: 6 }}>{label}</div>
              </div>
            ))}
          </div>
          <div className="mt-lg">
            {risk.factors.map((f) => (
              <div key={f.key} style={{ marginBottom: 12 }}>
                <div className="spread">
                  <span>{f.key} <span className="muted" style={{ fontSize: ".78rem" }}>· weight {f.weight}</span></span>
                  <strong>{f.score}/100</strong>
                </div>
                <div style={{ height: 7, background: "#232c45", borderRadius: 999, marginTop: 5 }}>
                  <div style={{
                    width: `${f.score}%`, height: "100%", borderRadius: 999,
                    background: f.score >= 80 ? "#22c55e" : f.score >= 60 ? "#eab308" : f.score >= 40 ? "#f97316" : "#ef4444",
                  }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {risk.warnings.length > 0 && (
        <Card title="Warnings" style={{ marginTop: 16 }}>
          {risk.warnings.map((w, i) => (
            <div key={i} className="warn" style={{ marginBottom: 8 }}>⚠️ {w}</div>
          ))}
        </Card>
      )}

      <Card title="Recommendations" style={{ marginTop: 16 }}>
        <div className="grid cols-2">
          {recs.map((r, i) => (
            <div key={i} className="card" style={{ background: "var(--bg-2)" }}>
              <div className="spread">
                <strong>{r.title}</strong>
                <Badge tone={severityTone(r.severity)}>{r.severity}</Badge>
              </div>
              <p style={{ margin: "8px 0" }}>{r.description}</p>
              {r.suggestedAction && <div className="notice" style={{ fontSize: ".85rem" }}>💡 {r.suggestedAction}</div>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
