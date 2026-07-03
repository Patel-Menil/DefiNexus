// Multi-chain registry (blueprint §9). The local Hardhat chain is the default for dev.
export const CHAINS = {
  31337: {
    id: 31337,
    name: "Hardhat Local",
    nativeCurrency: "ETH",
    rpcUrl: "http://127.0.0.1:8545",
    explorerUrl: "",
    isTestnet: true,
    protocols: ["DeFi Nexus Vault"],
  },
  11155111: {
    id: 11155111,
    name: "Ethereum Sepolia",
    nativeCurrency: "ETH",
    rpcUrl: "https://rpc.sepolia.org",
    explorerUrl: "https://sepolia.etherscan.io",
    isTestnet: true,
    protocols: ["Aave v3", "Compound", "Uniswap"],
  },
  421614: {
    id: 421614,
    name: "Arbitrum Sepolia",
    nativeCurrency: "ETH",
    rpcUrl: "https://sepolia-rollup.arbitrum.io/rpc",
    explorerUrl: "https://sepolia.arbiscan.io",
    isTestnet: true,
    protocols: ["Aave v3", "GMX", "Camelot"],
  },
  84532: {
    id: 84532,
    name: "Base Sepolia",
    nativeCurrency: "ETH",
    rpcUrl: "https://sepolia.base.org",
    explorerUrl: "https://sepolia.basescan.org",
    isTestnet: true,
    protocols: ["Aave v3", "Aerodrome", "Morpho"],
  },
  80002: {
    id: 80002,
    name: "Polygon Amoy",
    nativeCurrency: "POL",
    rpcUrl: "https://rpc-amoy.polygon.technology",
    explorerUrl: "https://amoy.polygonscan.com",
    isTestnet: true,
    protocols: ["Aave v3", "QuickSwap", "Morpho"],
  },
  11155420: {
    id: 11155420,
    name: "Optimism Sepolia",
    nativeCurrency: "ETH",
    rpcUrl: "https://sepolia.optimism.io",
    explorerUrl: "https://sepolia-optimism.etherscan.io",
    isTestnet: true,
    protocols: ["Aave v3", "Velodrome", "Synthetix"],
  },
};

export const DEFAULT_CHAIN_ID = 31337;

export function getChain(chainId) {
  return CHAINS[Number(chainId)] || null;
}

export function explorerTxUrl(chainId, hash) {
  const c = getChain(chainId);
  if (!c || !c.explorerUrl) return null;
  return `${c.explorerUrl}/tx/${hash}`;
}
