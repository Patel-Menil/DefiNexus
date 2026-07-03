import React, { useMemo, useState } from "react";
import { Card, Button, Badge, Spinner, severityTone } from "../components/ui";
import { generateInsight, INSIGHT_TYPES } from "../services/ai";
import { getPortfolio } from "../services/portfolio";
import { computeRisk } from "../services/risk";
import { getTopYields } from "../services/yield";
import { useLivePosition } from "../hooks/useLivePosition";

export default function AICenter() {
  const { holding } = useLivePosition();
  const portfolio = useMemo(() => getPortfolio(holding ? [holding] : []), [holding]);
  const risk = useMemo(() => computeRisk(portfolio), [portfolio]);
  const yields = useMemo(() => getTopYields(8), []);

  const [type, setType] = useState("portfolio_analysis");
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState(null);
  const [history, setHistory] = useState([]);

  const generate = async () => {
    setLoading(true);
    setInsight(null);
    // small artificial delay to mimic streaming/generation
    await new Promise((r) => setTimeout(r, 500));
    const result = await generateInsight(type, { portfolio, risk, yields });
    setInsight(result);
    setHistory((h) => [result, ...h].slice(0, 8));
    setLoading(false);
  };

  return (
    <div>
      <div className="spread">
        <div>
          <h2>AI Center</h2>
          <p style={{ margin: 0 }}>Read-only intelligence powered by a <strong>free local engine</strong> — no API key, no cost.</p>
        </div>
        {holding && <Badge tone="primary">🔗 Analyzing your on-chain vault deposit</Badge>}
      </div>

      <Card style={{ marginTop: 16 }}>
        <label className="field">Insight type</label>
        <div className="pill-row">
          {INSIGHT_TYPES.map((t) => (
            <span key={t.key} className={`pill ${type === t.key ? "active" : ""}`} onClick={() => setType(t.key)}>
              {t.icon} {t.label}
            </span>
          ))}
        </div>
        <div className="mt-lg">
          <Button variant="primary" onClick={generate} disabled={loading}>
            {loading ? <><Spinner /> Generating…</> : "✨ Generate Insight"}
          </Button>
          <span className="muted" style={{ marginLeft: 12, fontSize: ".82rem" }}>Engine: nexus-local-v1</span>
        </div>
      </Card>

      {insight && (
        <Card style={{ marginTop: 16 }} title={INSIGHT_TYPES.find((t) => t.key === insight.type)?.label}
          right={<Badge tone={severityTone(insight.severity)}>{insight.severity}</Badge>}>
          <p style={{ color: "var(--text)", fontSize: "1.02rem" }}>{insight.summary}</p>
          <ul style={{ lineHeight: 1.7, color: "var(--muted)" }}>
            {insight.bullets.map((b, i) => <li key={i}>{b}</li>)}
          </ul>
          {insight.actionItems?.length > 0 && (
            <div className="notice mt">
              <strong>Action items</strong>
              <ul style={{ margin: "6px 0 0", lineHeight: 1.6 }}>
                {insight.actionItems.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          )}
          <div className="muted" style={{ fontSize: ".75rem", marginTop: 10 }}>
            model: {insight.model} · {new Date(insight.createdAt).toLocaleString()}
          </div>
        </Card>
      )}

      {history.length > 1 && (
        <Card title="Insight History" style={{ marginTop: 16 }}>
          {history.slice(1).map((h, i) => (
            <div key={i} className="spread" style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
              <span>{INSIGHT_TYPES.find((t) => t.key === h.type)?.icon} {h.summary}</span>
              <Badge tone={severityTone(h.severity)}>{h.severity}</Badge>
            </div>
          ))}
        </Card>
      )}

      <div className="notice mt-lg" style={{ fontSize: ".85rem" }}>
        🔌 Want to use a real LLM later? Set <code>VITE_AI_PROVIDER</code> and <code>VITE_AI_KEY</code> in
        <code> frontend/.env</code> and implement the seam in <code>src/services/ai.js → callProvider()</code>.
        The rest of the UI stays identical.
      </div>
    </div>
  );
}
