import { create } from "zustand";
import { connect as connectWallet, hasMetaMask } from "../lib/eth";

// blueprint §11.1 #2 — walletStore
export const useWalletStore = create((set, get) => ({
  address: null,
  chainId: null,
  isConnected: false,
  connecting: false,
  error: null,

  connect: async () => {
    if (!hasMetaMask()) {
      set({ error: "MetaMask not found. Install it from metamask.io" });
      return;
    }
    set({ connecting: true, error: null });
    try {
      const { address, chainId } = await connectWallet();
      set({ address, chainId, isConnected: true, connecting: false });
      // react to account / network changes
      if (window.ethereum && !get()._listenersBound) {
        window.ethereum.on("accountsChanged", (accts) => {
          if (!accts.length) set({ address: null, isConnected: false });
          else set({ address: accts[0] });
        });
        window.ethereum.on("chainChanged", (hex) =>
          set({ chainId: parseInt(hex, 16) })
        );
        set({ _listenersBound: true });
      }
    } catch (e) {
      set({ connecting: false, error: e.message || "Failed to connect" });
    }
  },

  disconnect: () => set({ address: null, chainId: null, isConnected: false }),
}));
