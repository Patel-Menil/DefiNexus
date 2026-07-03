// Bridges your real on-chain vault deposit into the (otherwise mock) portfolio pages.
import { useEffect, useState } from "react";
import { useWalletStore } from "../store/walletStore";
import { getVaultInfo, isDeployed } from "../services/vault";

export function useLivePosition() {
  const { address, isConnected, chainId } = useWalletStore();
  const [holding, setHolding] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!isConnected || !isDeployed) {
        setHolding(null);
        return;
      }
      setLoading(true);
      try {
        const info = await getVaultInfo(address);
        if (!cancelled) {
          setHolding(
            info.userAssets > 0
              ? {
                  token: info.assetSymbol,
                  amount: info.userAssets,
                  protocol: "DeFi Nexus Vault",
                  apy: 0, // MockStrategy doesn't accrue real yield locally
                }
              : null
          );
        }
      } catch {
        if (!cancelled) setHolding(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [address, isConnected, chainId]);

  return { holding, loading };
}
