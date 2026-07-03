import { create } from "zustand";

// blueprint §11.1 #4 — yieldStore
export const useYieldStore = create((set) => ({
  filters: { minApy: 0, maxRisk: 100, search: "" },
  sortBy: "apy", // 'apy' | 'tvl' | 'risk'
  selectedChains: [],
  selectedProtocols: [],

  setFilter: (key, value) =>
    set((s) => ({ filters: { ...s.filters, [key]: value } })),
  setSortBy: (sortBy) => set({ sortBy }),
  toggleChain: (id) =>
    set((s) => ({
      selectedChains: s.selectedChains.includes(id)
        ? s.selectedChains.filter((c) => c !== id)
        : [...s.selectedChains, id],
    })),
  toggleProtocol: (name) =>
    set((s) => ({
      selectedProtocols: s.selectedProtocols.includes(name)
        ? s.selectedProtocols.filter((p) => p !== name)
        : [...s.selectedProtocols, name],
    })),
  reset: () =>
    set({
      filters: { minApy: 0, maxRisk: 100, search: "" },
      sortBy: "apy",
      selectedChains: [],
      selectedProtocols: [],
    }),
}));
