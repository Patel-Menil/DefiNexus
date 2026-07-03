import React from "react";
import { useWalletStore } from "../store/walletStore";
import { getChain } from "../config/chains";
import { Button, Badge } from "./ui";

const short = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "");

export default function WalletButton() {
  const { address, chainId, isConnected, connecting, connect, disconnect, error } = useWalletStore();
  const chain = getChain(chainId);

  if (isConnected) {
    return (
      <div className="row gap-sm" style={{ alignItems: "center" }}>
        <Badge tone={chain ? "primary" : "red"}>
          {chain ? chain.name : `Unknown chain ${chainId}`}
        </Badge>
        <Button variant="ghost" size="sm" onClick={disconnect}>
          {short(address)} · Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="row gap-sm" style={{ alignItems: "center" }}>
      {error && <span className="muted" style={{ fontSize: ".78rem", color: "#fecaca" }}>{error}</span>}
      <Button variant="primary" onClick={connect} disabled={connecting}>
        {connecting ? "Connecting…" : "Connect Wallet"}
      </Button>
    </div>
  );
}
