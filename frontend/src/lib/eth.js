import { BrowserProvider, Contract, formatUnits, parseUnits } from "ethers";
import deployed from "../config/deployed.json";
import { ERC20_ABI, VAULT_ABI, RISK_ORACLE_ABI, REGISTRY_ABI, LENDING_ABI, CONFIG_ABI, PRICE_ORACLE_ABI } from "../abis";

export const contracts = deployed.contracts;
export const isDeployed = Boolean(deployed.contracts.DeFiNexusVault);

export function hasMetaMask() {
  return typeof window !== "undefined" && Boolean(window.ethereum);
}

export function getProvider() {
  if (!hasMetaMask()) throw new Error("MetaMask not found. Install it from metamask.io");
  return new BrowserProvider(window.ethereum);
}

export const isLendingDeployed = Boolean(deployed.contracts.DeFiNexusLending);

export async function connect() {
  const provider = getProvider();
  const accounts = await provider.send("eth_requestAccounts", []);
  const network = await provider.getNetwork();
  return { address: accounts[0], chainId: Number(network.chainId) };
}

export async function getSigner() {
  const provider = getProvider();
  return provider.getSigner();
}

// ---- Contract factories ----
export async function erc20(address, withSigner = false) {
  const provider = getProvider();
  const runner = withSigner ? await provider.getSigner() : provider;
  return new Contract(address, ERC20_ABI, runner);
}

export async function vault(withSigner = false) {
  const provider = getProvider();
  const runner = withSigner ? await provider.getSigner() : provider;
  return new Contract(contracts.DeFiNexusVault, VAULT_ABI, runner);
}

export async function riskOracle() {
  const provider = getProvider();
  return new Contract(contracts.RiskOracle, RISK_ORACLE_ABI, provider);
}

export async function registry() {
  const provider = getProvider();
  return new Contract(contracts.DeFiNexusRegistry, REGISTRY_ABI, provider);
}

export async function lending(withSigner = false) {
  const provider = getProvider();
  const runner = withSigner ? await provider.getSigner() : provider;
  return new Contract(contracts.DeFiNexusLending, LENDING_ABI, runner);
}

export async function config() {
  const provider = getProvider();
  return new Contract(contracts.DeFiNexusConfig, CONFIG_ABI, provider);
}

export async function priceOracle() {
  const provider = getProvider();
  return new Contract(contracts.PriceOracle, PRICE_ORACLE_ABI, provider);
}

export { formatUnits, parseUnits };

// Prompt MetaMask to add / switch to the local Hardhat network.
export async function addLocalNetwork() {
  if (!hasMetaMask()) throw new Error("MetaMask not found");
  await window.ethereum.request({
    method: "wallet_addEthereumChain",
    params: [
      {
        chainId: "0x7A69", // 31337
        chainName: "Hardhat Local",
        nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        rpcUrls: ["http://127.0.0.1:8545"],
      },
    ],
  });
}
