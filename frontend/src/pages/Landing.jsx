import React from "react";
import { Link } from "react-router-dom";
import { Card, Button } from "../components/ui";
import { PROTOCOLS } from "../data/mock";

const FEATURES = [
  { icon: "🌾", title: "Yield Aggregation", desc: "Discover and rank the best risk-adjusted APYs across 5 chains and top protocols." },
  { icon: "🏦", title: "Lending & Vaults", desc: "Deposit into an ERC-4626 vault, supply/borrow, and track your health factor live." },
  { icon: "🛡️", title: "Risk Engine", desc: "Asset, protocol, portfolio and liquidation risk scored 0–100 with clear warnings." },
  { icon: "🤖", title: "AI Insights", desc: "Free, local, read-only intelligence: portfolio analysis, suggestions & scenarios." },
  { icon: "🔗", title: "Multi-Chain", desc: "Ethereum, Arbitrum, Base, Polygon & Optimism testnets — plus a local Hardhat chain." },
  { icon: "🔒", title: "Secure by Design", desc: "ReentrancyGuard, SafeERC20, AccessControl, Pausable & custom errors in every contract." },
];

const ROADMAP = [
  { phase: "Phase 1–2", title: "Architecture, DB & schema", done: true },
  { phase: "Phase 3", title: "Backend APIs (services layer)", done: true },
  { phase: "Phase 4", title: "Smart contracts (5 deployed)", done: true },
  { phase: "Phase 5", title: "Frontend (9 pages)", done: true },
  { phase: "Phase 6", title: "AI layer (local engine)", done: true },
  { phase: "Phase 7–8", title: "Testing & deployment", done: false },
];

const FAQ = [
  { q: "Is this really free?", a: "Yes. It runs on a local Hardhat chain with no paid RPC, no API keys, and no cloud accounts." },
  { q: "Do I need real crypto?", a: "No. Hardhat gives you 20 accounts preloaded with 10,000 test ETH each." },
  { q: "Where does the AI run?", a: "A built-in local engine (no OpenAI key). You can plug a real provider in later via .env." },
];

export default function Landing() {
  return (
    <div>
      {/* Nav */}
      <div className="spread" style={{ padding: "18px 26px", borderBottom: "1px solid var(--border)" }}>
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-badge">N</span>
          <span>DeFi <span className="gradient-text">Nexus</span></span>
        </div>
        <Link to="/dashboard"><Button variant="primary">Launch App →</Button></Link>
      </div>

      {/* Hero */}
      <section className="hero">
        <span className="badge primary">Multi-Chain DeFi Yield Aggregator · Free Edition</span>
        <h1 className="mt">Earn smarter yield with<br /><span className="gradient-text">AI-powered risk intelligence</span></h1>
        <p>
          Aggregate the best yields across five chains, lend into audited-style vaults, and let a built-in
          risk engine and AI advisor guide every move — all running free on your own machine.
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link to="/dashboard"><Button variant="primary">Open Dashboard</Button></Link>
          <Link to="/yield"><Button variant="ghost">Explore Yields</Button></Link>
        </div>
        <div className="logo-strip mt-lg">
          {PROTOCOLS.slice(0, 5).map((p) => (
            <span key={p.id}>{p.logo} {p.name}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="content" style={{ margin: "0 auto" }}>
        <h2 className="center">Everything you need in one Nexus</h2>
        <p className="center" style={{ marginBottom: 22 }}>Ten architectural layers, six flagship features.</p>
        <div className="grid cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title}>
              <div className="feature-ico">{f.icon}</div>
              <h3 className="mt">{f.title}</h3>
              <p style={{ margin: 0 }}>{f.desc}</p>
            </Card>
          ))}
        </div>

        {/* Roadmap */}
        <h2 className="mt-lg center">Build Roadmap</h2>
        <div className="grid cols-3 mt">
          {ROADMAP.map((r) => (
            <Card key={r.phase}>
              <div className="spread">
                <span className="badge">{r.phase}</span>
                <span className={`badge ${r.done ? "green" : "yellow"}`}>{r.done ? "✓ Done" : "Planned"}</span>
              </div>
              <h4 className="mt">{r.title}</h4>
            </Card>
          ))}
        </div>

        {/* FAQ */}
        <h2 className="mt-lg center">FAQ</h2>
        <div className="grid cols-3 mt">
          {FAQ.map((f) => (
            <Card key={f.q}>
              <h4>{f.q}</h4>
              <p style={{ margin: 0 }}>{f.a}</p>
            </Card>
          ))}
        </div>

        <footer className="center mt-lg" style={{ padding: "40px 0", color: "var(--muted)" }}>
          <div className="brand" style={{ justifyContent: "center", padding: 0 }}>
            <span className="brand-badge">N</span> DeFi Nexus
          </div>
          <p style={{ marginTop: 8 }}>Free & open-source · MIT License · Built for learning DeFi from scratch.</p>
        </footer>
      </section>
    </div>
  );
}
