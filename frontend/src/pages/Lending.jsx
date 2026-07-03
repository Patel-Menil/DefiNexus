import React, { useEffect, useState, useCallback } from "react";
import { Card, StatCard, Button, Badge, Spinner, HealthFactor, fmtUsd, fmtNum } from "../components/ui";
import { useWalletStore } from "../store/walletStore";
import { getVaultInfo, faucet, approve, deposit, withdraw, isDeployed } from "../services/vault";
import { SAMPLE_LENDING } from "../data/mock";
import { addActivity } from "../lib/activity";

export default function Lending() {
  const { address, isConnected, connect } = useWalletStore();
  const [tab, setTab] = useState("supply");
  const [info, setInfo] = useState(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    if (!isConnected || !isDeployed) return;
    try {
      setInfo(await getVaultInfo(address));
    } catch (e) {
      setMsg({ type: "warn", text: e.message });
    }
  }, [address, isConnected]);

  useEffect(() => { load(); }, [load]);

  const run = async (label, fn, activity) => {
    setBusy(label); setMsg(null);
    try {
      await fn();
      if (activity) addActivity(activity);
      await load();
      // Only clear the amount after the actual Deposit/Withdraw/Faucet completes.
      // Clearing it after "Approve" wiped the input, so the very next click on
      // "Deposit" had nothing to submit (need === 0) and silently did nothing.
      if (label !== "Approve") setAmount("");
      setMsg({
        type: "ok",
        text: label === "Approve"
          ? "Approve successful — now click Deposit to complete the transaction."
          : `${label} successful.`,
      });
    } catch (e) {
      setMsg({ type: "warn", text: e.shortMessage || e.message || "Transaction failed" });
    } finally {
      setBusy("");
    }
  };

  // ---- Guards ----
  if (!isDeployed) {
    return (
      <Card style={{ marginTop: 8 }}>
        <h2>Lending</h2>
        <div className="notice mt">
          <strong>Contracts not deployed yet.</strong>
          <p style={{ margin: "6px 0 0" }}>
            Run <code>npx hardhat run scripts/deploy.js --network localhost</code> in the <code>contracts</code> folder,
            then restart the dev server. The deploy script writes the addresses to <code>src/config/deployed.json</code>.
          </p>
        </div>
      </Card>
    );
  }

  if (!isConnected) {
    return (
      <Card style={{ marginTop: 8 }}>
        <h2>Lending</h2>
        <div className="empty">
          <div style={{ fontSize: "2rem" }}>🔌</div>
          <h3>Connect your wallet</h3>
          <p>Connect MetaMask (Hardhat Local network) to supply and withdraw from the Nexus Vault.</p>
          <Button variant="primary" onClick={connect}>Connect Wallet</Button>
        </div>
      </Card>
    );
  }

  const need = amount ? Number(amount) : 0;
  const needsApproval = info && tab === "supply" && need > (info.allowance || 0);
  const maxWithdraw = info?.userAssets || 0;

  // simple lending simulation (client-side, blueprint §5 /lending/simulate)
  const simSupplied = (SAMPLE_LENDING.supplied) + (tab === "supply" ? need : 0);
  const simBorrowed = SAMPLE_LENDING.borrowed;
  const simHF = simBorrowed > 0 ? (simSupplied * (SAMPLE_LENDING.liqThreshold / 100)) / simBorrowed : 999;

  return (
    <div>
      <h2>Lending & Vault</h2>
      <p>Supply into the ERC-4626 Nexus Vault, withdraw anytime, and preview your health factor.</p>

      <div className="grid cols-4 mt">
        <StatCard label="Vault TVL" value={`${fmtNum(info?.totalAssets ?? 0)} ${info?.assetSymbol ?? ""}`} />
        <StatCard label="Your Deposit" value={`${fmtNum(info?.userAssets ?? 0)} ${info?.assetSymbol ?? ""}`}
          sub={`${fmtNum(info?.shares ?? 0)} shares`} />
        <StatCard label="Wallet Balance" value={`${fmtNum(info?.walletBalance ?? 0)} ${info?.assetSymbol ?? ""}`} />
        <StatCard label="Vault Risk Score" value={`${info?.riskScore ?? "—"}/100`} />
      </div>

      <div className="grid mt" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
        <Card>
          <div className="tabs" style={{ marginBottom: 16 }}>
            <div className={`tab ${tab === "supply" ? "active" : ""}`} onClick={() => setTab("supply")}>Supply</div>
            <div className={`tab ${tab === "withdraw" ? "active" : ""}`} onClick={() => setTab("withdraw")}>Withdraw</div>
          </div>

          <label className="field">
            Amount ({info?.assetSymbol})
            {tab === "withdraw" && <span className="muted"> · max {fmtNum(maxWithdraw)}</span>}
          </label>
          <input className="input" type="number" min="0" placeholder="0.0" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
          <div className="pill-row mt">
            {[25, 50, 75, 100].map((pct) => {
              const base = tab === "supply" ? info?.walletBalance ?? 0 : maxWithdraw;
              return (
                <span key={pct} className="pill" onClick={() => setAmount(String(+(base * pct / 100).toFixed(4)))}>
                  {pct}%
                </span>
              );
            })}
          </div>

          <div className="mt-lg">
            {tab === "supply" ? (
              needsApproval ? (
                <Button variant="primary" full disabled={!!busy || need <= 0}
                  onClick={() => run("Approve", () => approve(amount),
                    { type: "Approve", detail: `${info.assetSymbol} spend`, amount: need })}>
                  {busy === "Approve" ? <><Spinner /> Approving…</> : `Approve ${info?.assetSymbol}`}
                </Button>
              ) : (
                <Button variant="primary" full disabled={!!busy || need <= 0 || need > (info?.walletBalance ?? 0)}
                  onClick={() => run("Deposit", () => deposit(amount, address),
                    { type: "Deposit", detail: "Nexus Vault", amount: need })}>
                  {busy === "Deposit" ? <><Spinner /> Depositing…</> : "Deposit"}
                </Button>
              )
            ) : (
              <Button variant="primary" full disabled={!!busy || need <= 0 || need > maxWithdraw}
                onClick={() => run("Withdraw", () => withdraw(amount, address, address),
                  { type: "Withdraw", detail: "Nexus Vault", amount: need })}>
                {busy === "Withdraw" ? <><Spinner /> Withdrawing…</> : "Withdraw"}
              </Button>
            )}
            <Button variant="ghost" full disabled={!!busy} style={{ marginTop: 8 }}
              onClick={() => run("Faucet", () => faucet(), { type: "Faucet", detail: "1,000 dnUSD", amount: 1000 })}>
              {busy === "Faucet" ? <><Spinner /> Minting…</> : "🚰 Get 1,000 test dnUSD"}
            </Button>
          </div>

          {msg && <div className={`mt ${msg.type === "ok" ? "notice" : "warn"}`}>{msg.text}</div>}
        </Card>

        <Card title="Position Health (simulation)">
          <HealthFactor value={simHF > 10 ? 10 : simHF} />
          <div className="mt">
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">Supplied</span><span className="mono">{fmtUsd(simSupplied)}</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">Borrowed</span><span className="mono">{fmtUsd(simBorrowed)}</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">LTV</span><span className="mono">{SAMPLE_LENDING.ltv}%</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">Liq. Threshold</span><span className="mono">{SAMPLE_LENDING.liqThreshold}%</span></div>
          </div>
          <div className="notice mt" style={{ fontSize: ".82rem" }}>
            Simulation is read-only (blueprint §5 <code>/lending/simulate</code>). Depositing more collateral raises your health factor.
          </div>
        </Card>
      </div>
    </div>
  );
}
