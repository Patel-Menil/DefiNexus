import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import WalletButton from "./WalletButton";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/portfolio", label: "Portfolio", icon: "💼" },
  { to: "/yield", label: "Yield", icon: "🌾" },
  { to: "/lending", label: "Lending", icon: "🏦" },
  { to: "/borrow", label: "Borrow", icon: "💸" },
  { to: "/risk", label: "Risk Center", icon: "🛡️" },
  { to: "/ai", label: "AI Center", icon: "🤖" },
  { to: "/activity", label: "Activity", icon: "📜" },
  { to: "/settings", label: "Settings", icon: "⚙️" },
];

export default function Layout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-badge">N</span>
          <span>DeFi <span className="gradient-text">Nexus</span></span>
        </NavLink>
        <nav>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <span className="nav-ico">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ marginTop: 24 }}>
          <a href="/" className="nav-link"><span className="nav-ico">🌐</span>Landing</a>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <strong style={{ fontSize: "1.02rem" }}>Multi-Chain Yield Aggregator</strong>
          <WalletButton />
        </header>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
