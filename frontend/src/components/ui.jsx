// Reusable UI primitives (blueprint §7.2 component library).
import React from "react";

export const fmtUsd = (n, max = 2) =>
  (n ?? 0).toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: max });
export const fmtNum = (n, max = 2) =>
  (n ?? 0).toLocaleString(undefined, { maximumFractionDigits: max });
export const fmtCompact = (n) =>
  (n ?? 0).toLocaleString(undefined, { notation: "compact", maximumFractionDigits: 1 });

export function Card({ title, children, right, style }) {
  return (
    <div className="card" style={style}>
      {(title || right) && (
        <div className="spread">
          {title && <div className="card-title">{title}</div>}
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ label, value, delta, deltaDir, sub }) {
  return (
    <div className="card stat">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {delta != null && (
        <div className={`delta ${deltaDir}`}>
          {deltaDir === "up" ? "▲" : "▼"} {delta}
        </div>
      )}
      {sub && <div className="muted" style={{ fontSize: ".82rem" }}>{sub}</div>}
    </div>
  );
}

export function Badge({ children, tone = "" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export function Button({ children, onClick, variant = "", disabled, size, full, type = "button" }) {
  const cls = ["btn", variant, size, full ? "full" : ""].filter(Boolean).join(" ");
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Spinner() {
  return <span className="spinner" />;
}

export function EmptyState({ icon = "📭", title, children }) {
  return (
    <div className="empty">
      <div style={{ fontSize: "2rem", marginBottom: 8 }}>{icon}</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}

export function riskTone(score) {
  if (score >= 80) return "green";
  if (score >= 60) return "yellow";
  if (score >= 40) return "orange";
  return "red";
}

// Circular risk gauge (SVG, no deps). §7.2 RiskGauge
export function RiskGauge({ score = 0, size = 160, label }) {
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const color =
    score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : score >= 40 ? "#f97316" : "#ef4444";
  return (
    <div className="gauge-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#232c45" strokeWidth="12" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          flexDirection: "column",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", fontWeight: 800, color }}>{score}</div>
          <div className="muted" style={{ fontSize: ".75rem" }}>{label || "/ 100"}</div>
        </div>
      </div>
    </div>
  );
}

// Health factor meter (§7.2 HealthFactor)
export function HealthFactor({ value }) {
  const color = value >= 2 ? "#22c55e" : value >= 1.3 ? "#eab308" : "#ef4444";
  const pct = Math.min(100, (value / 3) * 100);
  return (
    <div>
      <div className="spread">
        <span className="muted" style={{ fontSize: ".82rem" }}>Health Factor</span>
        <strong style={{ color }}>{value.toFixed(2)}</strong>
      </div>
      <div style={{ height: 8, background: "#232c45", borderRadius: 999, marginTop: 6 }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 999 }} />
      </div>
      <div className="muted" style={{ fontSize: ".72rem", marginTop: 4 }}>
        {value < 1.3 ? "⚠️ Liquidation risk" : value < 2 ? "Caution zone" : "Safe zone"}
      </div>
    </div>
  );
}

export function severityTone(sev) {
  return { low: "green", medium: "yellow", high: "orange", critical: "red" }[sev] || "";
}
