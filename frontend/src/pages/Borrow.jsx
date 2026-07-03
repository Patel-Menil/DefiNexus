import React, { useEffect, useState, useCallback } from "react";
import { Card, StatCard, Button, Badge, Spinner, HealthFactor, fmtUsd, fmtNum } from "../components/ui";
import { useWalletStore } from "../store/walletStore";
import {
  getLendingInfo, isLendingDeployed, decodeLendingError,
  approveCollateral, approveDebt, depositCollateral, borrow, repay, withdrawCollateral,
  simulateHealthFactor,
} from "../services/lending";
import { addActivity } from "../lib/activity";

const TABS = [
  { key: "deposit", label: "Add Collateral" },
  { key: "borrow", label: "Borrow" },
  { key: "repay", label: "Repay" },
  { key: "withdraw", label: "Withdraw Collateral" },
];

function hfLabel(hf) {
  if (hf === Infinity) return { text: "No debt", tone: "green" };
  if (hf >= 1.5) return { text: "Healthy", tone: "green" };
  if (hf >= 1.15) return { text: "Moderate", tone: "yellow" };
  if (hf >= 1.0) return { text: "At risk", tone: "orange" };
  return { text: "Liquidatable", tone: "red" };
}

export default function Borrow() {
  const { address, isConnected, connect } = useWalletStore();
  const [tab, setTab] = useState("deposit");
  const [info, setInfo] = useState(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    if (!isConnected || !isLendingDeployed) return;
    try {
      setInfo(await getLendingInfo(address));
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
      setAmount("");
      setMsg({ type: "ok", text: `${label} successful.` });
    } catch (e) {
      setMsg({ type: "warn", text: decodeLendingError(e) });
    } finally {
      setBusy("");
    }
  };

  if (!isLendingDeployed) {
    return (
      <Card style={{ marginTop: 8 }}>
        <h2>Borrow</h2>
        <div className="notice mt">
          <strong>Lending market not deployed yet.</strong>
          <p style={{ margin: "6px 0 0" }}>
            Re-run <code>npx hardhat run scripts/deploy.js --network localhost</code> in the <code>contracts</code> folder
            (this version deploys the new lending contracts), then restart the dev server.
          </p>
        </div>
      </Card>
    );
  }

  if (!isConnected) {
    return (
      <Card style={{ marginTop: 8 }}>
        <h2>Borrow</h2>
        <div className="empty">
          <div style={{ fontSize: "2rem" }}>🔌</div>
          <h3>Connect your wallet</h3>
          <p>Connect MetaMask (Hardhat Local network) to deposit collateral and borrow against it.</p>
          <Button variant="primary" onClick={connect}>Connect Wallet</Button>
        </div>
      </Card>
    );
  }

  const need = amount ? Number(amount) : 0;
  const cs = info?.collateralSymbol ?? "dnETH";
  const ds = info?.debtSymbol ?? "dnUSD";

  // Projected health factor for the pending action (mirrors the contract's check).
  const projectedHF = info ? simulateHealthFactor(info, {
    addCollateral: tab === "deposit" ? need : 0,
    addBorrow: tab === "borrow" ? need : 0,
    removeCollateral: tab === "withdraw" ? need : 0,
    repayDebt: tab === "repay" ? need : 0,
  }) : Infinity;

  const wouldBreach = (tab === "borrow" || tab === "withdraw") && need > 0 && projectedHF < 1;

  // Approval needs
  const needsCollApproval = tab === "deposit" && need > (info?.collateralAllowance ?? 0);
  const maxByAction = {
    deposit: info?.collateralWallet ?? 0,
    borrow: info?.maxBorrowable ?? 0,
    repay: Math.min(info?.debtOwed ?? 0, info?.debtWallet ?? 0),
    withdraw: info?.collateralDeposited ?? 0,
  }[tab];

  const curHF = info?.healthFactor ?? Infinity;
  const cur = hfLabel(curHF);
  const proj = hfLabel(projectedHF);

  const thresholdPct = info?.liquidationThresholdPct ?? 0;

  return (
    <div>
      <div className="spread">
        <div>
          <h2>Borrow</h2>
          <p style={{ margin: 0 }}>
            Deposit {cs} collateral and borrow {ds}. Every borrow / withdrawal is gated
            <strong> on-chain</strong> by the liquidation threshold.
          </p>
        </div>
        <Badge tone={info?.collateralPrice ? "primary" : "yellow"}>
          {info?.collateralPrice
            ? `🌍 ${cs} = ${fmtUsd(info.collateralPrice)} (live)`
            : "prices loading…"}
        </Badge>
      </div>

      <div className="grid cols-4 mt">
        <StatCard label="Your Collateral" value={`${fmtNum(info?.collateralDeposited ?? 0)} ${cs}`}
          sub={fmtUsd(info?.collateralValueUSD ?? 0)} />
        <StatCard label="Your Debt" value={`${fmtNum(info?.debtOwed ?? 0)} ${ds}`}
          sub={fmtUsd(info?.debtValueUSD ?? 0)} />
        <StatCard label="Health Factor"
          value={curHF === Infinity ? "∞" : curHF.toFixed(2)} sub={cur.text} />
        <StatCard label="Liq. Threshold" value={`${thresholdPct}%`}
          sub={`Max borrow ${fmtNum(info?.maxBorrowable ?? 0)} ${ds}`} />
      </div>

      <div className="grid mt" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
        <Card>
          <div className="tabs" style={{ marginBottom: 16, flexWrap: "wrap" }}>
            {TABS.map((t) => (
              <div key={t.key} className={`tab ${tab === t.key ? "active" : ""}`}
                onClick={() => { setTab(t.key); setAmount(""); setMsg(null); }}>
                {t.label}
              </div>
            ))}
          </div>

          <label className="field">
            Amount ({tab === "deposit" || tab === "withdraw" ? cs : ds})
            <span className="muted"> · max {fmtNum(maxByAction, 4)}</span>
          </label>
          <input className="input" type="number" min="0" placeholder="0.0" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
          <div className="pill-row mt">
            {[25, 50, 75, 100].map((pct) => (
              <span key={pct} className="pill"
                onClick={() => setAmount(String(+(maxByAction * pct / 100).toFixed(4)))}>
                {pct}%
              </span>
            ))}
          </div>

          {/* Live threshold gate preview */}
          {(tab === "borrow" || tab === "withdraw") && need > 0 && (
            <div className={`mt ${wouldBreach ? "warn" : "notice"}`} style={{ fontSize: ".85rem" }}>
              {wouldBreach
                ? `⛔ Blocked: this would drop your health factor to ${projectedHF.toFixed(2)} (below 1.00). The contract will reject it.`
                : `✅ Health factor after: ${projectedHF === Infinity ? "∞" : projectedHF.toFixed(2)} — safe.`}
            </div>
          )}

          <div className="mt-lg">
            {tab === "deposit" && (
              needsCollApproval ? (
                <Button variant="primary" full disabled={!!busy || need <= 0}
                  onClick={() => run("Approve", () => approveCollateral(amount),
                    { type: "Approve", detail: `${cs} spend`, amount: need })}>
                  {busy === "Approve" ? <><Spinner /> Approving…</> : `Approve ${cs}`}
                </Button>
              ) : (
                <Button variant="primary" full disabled={!!busy || need <= 0 || need > (info?.collateralWallet ?? 0)}
                  onClick={() => run("Deposit", () => depositCollateral(amount),
                    { type: "Add Collateral", detail: `${cs}`, amount: need })}>
                  {busy === "Deposit" ? <><Spinner /> Depositing…</> : `Deposit ${cs}`}
                </Button>
              )
            )}

            {tab === "borrow" && (
              <Button variant="primary" full
                disabled={!!busy || need <= 0 || wouldBreach}
                onClick={() => run("Borrow", () => borrow(amount),
                  { type: "Borrow", detail: `${ds}`, amount: need })}>
                {busy === "Borrow" ? <><Spinner /> Borrowing…</> : wouldBreach ? "Exceeds threshold" : `Borrow ${ds}`}
              </Button>
            )}

            {tab === "repay" && (
              <Button variant="primary" full disabled={!!busy || need <= 0 || need > (info?.debtWallet ?? 0)}
                onClick={() => run("Repay", async () => {
                  await approveDebt(amount);
                  await repay(amount);
                }, { type: "Repay", detail: `${ds}`, amount: need })}>
                {busy === "Repay" ? <><Spinner /> Repaying…</> : `Repay ${ds}`}
              </Button>
            )}

            {tab === "withdraw" && (
              <Button variant="primary" full disabled={!!busy || need <= 0 || wouldBreach || need > (info?.collateralDeposited ?? 0)}
                onClick={() => run("Withdraw", () => withdrawCollateral(amount),
                  { type: "Withdraw Collateral", detail: `${cs}`, amount: need })}>
                {busy === "Withdraw" ? <><Spinner /> Withdrawing…</> : wouldBreach ? "Exceeds threshold" : `Withdraw ${cs}`}
              </Button>
            )}
          </div>

          {msg && <div className={`mt ${msg.type === "ok" ? "notice" : "warn"}`}>{msg.text}</div>}
        </Card>

        <Card title="Position Health">
          <HealthFactor value={projectedHF > 10 ? 10 : projectedHF} />
          <div className="center" style={{ marginTop: 6 }}>
            <Badge tone={proj.tone}>
              {need > 0 ? "After action: " : "Current: "}
              {projectedHF === Infinity ? "∞" : projectedHF.toFixed(2)} · {proj.text}
            </Badge>
          </div>
          <div className="mt-lg">
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">Collateral value</span><span className="mono">{fmtUsd(info?.collateralValueUSD ?? 0)}</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">Debt value</span><span className="mono">{fmtUsd(info?.debtValueUSD ?? 0)}</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">Liq. threshold</span><span className="mono">{thresholdPct}%</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">{cs} price</span><span className="mono">{fmtUsd(info?.collateralPrice ?? 0)}</span></div>
            <div className="spread" style={{ padding: "5px 0" }}><span className="muted">{ds} price</span><span className="mono">{fmtUsd(info?.debtPrice ?? 0)}</span></div>
          </div>
          <div className="notice mt" style={{ fontSize: ".82rem" }}>
            Health factor = (collateral USD × liq. threshold) ÷ debt USD. Below <strong>1.00</strong> the on-chain
            transaction reverts — the threshold is enforced in Solidity, not just here.
          </div>
        </Card>
      </div>
    </div>
  );
}
