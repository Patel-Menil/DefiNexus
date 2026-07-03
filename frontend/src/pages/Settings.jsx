import React from "react";
import { Card, Button, Badge } from "../components/ui";
import { useSettingsStore } from "../store/settingsStore";
import { addLocalNetwork } from "../lib/eth";
import { CHAINS } from "../config/chains";

export default function Settings() {
  const s = useSettingsStore();

  return (
    <div>
      <h2>Settings</h2>
      <p>Preferences are saved locally in your browser.</p>

      <div className="grid cols-2 mt">
        <Card title="Networks">
          <p className="muted" style={{ marginTop: 0 }}>Toggle the chains you want to track.</p>
          <div className="pill-row">
            {Object.values(CHAINS).map((c) => (
              <span key={c.id}
                className={`pill ${s.preferredChains.includes(c.id) ? "active" : ""}`}
                onClick={() => s.togglePreferredChain(c.id)}>
                {c.name}
              </span>
            ))}
          </div>
          <div className="mt-lg">
            <Button variant="ghost" onClick={() => addLocalNetwork().catch((e) => alert(e.message))}>
              ➕ Add Hardhat Local to MetaMask
            </Button>
          </div>
        </Card>

        <Card title="Trading">
          <label className="field">Slippage tolerance: {s.slippage}%</label>
          <input type="range" min="0.1" max="5" step="0.1" value={s.slippage}
            style={{ width: "100%" }} onChange={(e) => s.setSlippage(Number(e.target.value))} />

          <label className="field">Display currency</label>
          <select value={s.currency} onChange={(e) => s.setCurrency(e.target.value)}>
            <option value="USD">USD ($)</option>
            <option value="ETH">ETH (Ξ)</option>
          </select>
        </Card>

        <Card title="Notifications">
          {Object.entries(s.notifications).map(([key, val]) => (
            <div key={key} className="spread" style={{ padding: "8px 0" }}>
              <span style={{ textTransform: "capitalize" }}>{key.replace(/([A-Z])/g, " $1")}</span>
              <label style={{ cursor: "pointer" }}>
                <input type="checkbox" checked={val} onChange={(e) => s.setNotification(key, e.target.checked)} />
              </label>
            </div>
          ))}
        </Card>

        <Card title="Appearance">
          <div className="pill-row">
            {["dark", "light"].map((t) => (
              <span key={t} className={`pill ${s.theme === t ? "active" : ""}`} onClick={() => s.setTheme(t)}>
                {t === "dark" ? "🌙 Dark" : "☀️ Light"}
              </span>
            ))}
          </div>
          <p className="muted mt" style={{ fontSize: ".82rem" }}>
            (Dark theme is fully styled. Light theme is a preference stub you can extend.)
          </p>
          <div className="mt">
            <Badge tone="primary">DeFi Nexus · Free Edition v1.0</Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}
