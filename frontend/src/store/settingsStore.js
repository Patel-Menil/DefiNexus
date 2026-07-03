import { create } from "zustand";
import { persist } from "zustand/middleware";

// blueprint §11.1 #6 — settingsStore (persisted to localStorage)
export const useSettingsStore = create(
  persist(
    (set) => ({
      theme: "dark",
      slippage: 0.5,
      preferredChains: [31337, 11155111, 84532],
      currency: "USD",
      notifications: { yieldAlerts: true, riskAlerts: true, priceAlerts: false },

      setTheme: (theme) => set({ theme }),
      setSlippage: (slippage) => set({ slippage }),
      setCurrency: (currency) => set({ currency }),
      togglePreferredChain: (id) =>
        set((s) => ({
          preferredChains: s.preferredChains.includes(id)
            ? s.preferredChains.filter((c) => c !== id)
            : [...s.preferredChains, id],
        })),
      setNotification: (key, value) =>
        set((s) => ({ notifications: { ...s.notifications, [key]: value } })),
    }),
    { name: "defi-nexus-settings" }
  )
);
