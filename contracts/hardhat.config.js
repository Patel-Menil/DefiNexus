require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Free public testnet RPCs are optional. The local Hardhat network needs nothing.
const { SEPOLIA_RPC_URL, ARBITRUM_SEPOLIA_RPC_URL, BASE_SEPOLIA_RPC_URL,
        POLYGON_AMOY_RPC_URL, OPTIMISM_SEPOLIA_RPC_URL, PRIVATE_KEY,
        MAINNET_RPC_URL, FORK_BLOCK } = process.env;

const accounts = PRIVATE_KEY ? [PRIVATE_KEY] : [];

// ---- Real-world mainnet fork (free, no signup) ----------------------------
// Set FORK=1 to fork Ethereum mainnet so the lending market reads REAL Chainlink
// prices. Override the endpoint with MAINNET_RPC_URL if the default rate-limits.
// Pin FORK_BLOCK for fast cached runs; leave empty for live (latest) prices.
const FORK_ENABLED = process.env.FORK === "1";
const forkUrl = MAINNET_RPC_URL || "https://eth.llamarpc.com";
const forking = FORK_ENABLED
  ? { url: forkUrl, ...(FORK_BLOCK ? { blockNumber: Number(FORK_BLOCK) } : {}) }
  : undefined;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: false,
      evmVersion: "cancun",
    },
  },
  networks: {
    // Default in-process network + the standalone `npx hardhat node`
    // hardfork must support MCOPY (used by newer OpenZeppelin releases).
    // When FORK=1, this network forks Ethereum mainnet for real Chainlink prices.
    hardhat: { chainId: 31337, hardfork: "cancun", forking },
    localhost: { url: "http://127.0.0.1:8545", chainId: 31337 },

    // ---- Free public testnets (optional; fill contracts/.env to use) ----
    sepolia: { url: SEPOLIA_RPC_URL || "", chainId: 11155111, accounts },
    arbitrumSepolia: { url: ARBITRUM_SEPOLIA_RPC_URL || "", chainId: 421614, accounts },
    baseSepolia: { url: BASE_SEPOLIA_RPC_URL || "", chainId: 84532, accounts },
    polygonAmoy: { url: POLYGON_AMOY_RPC_URL || "", chainId: 80002, accounts },
    optimismSepolia: { url: OPTIMISM_SEPOLIA_RPC_URL || "", chainId: 11155420, accounts },
  },
};
