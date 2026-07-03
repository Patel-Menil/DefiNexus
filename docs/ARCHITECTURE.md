# DeFi Nexus — Architecture (Free / Runnable Edition)

This edition condenses the enterprise blueprint into a **two-package**, **zero-cost**, **runnable** app
while preserving the layered architecture. Nothing here requires a paid service.

## Layers (blueprint §1 → this repo)

| Blueprint layer | Implemented as |
|---|---|
| User / Browser | `frontend/` — React 18 + Vite |
| State Layer | Zustand stores in `frontend/src/store/` (§11) |
| API / Service Layer | `frontend/src/services/` — pure functions with a clear seam to a real backend |
| Data Layer | `frontend/src/data/mock.js` (stands in for Postgres/Prisma §4) + `localStorage` |
| Blockchain Layer | `frontend/src/lib/eth.js` — ethers v6 + MetaMask + multi-chain config |
| Smart Contracts | `contracts/contracts/**` — 5 contracts (§6) via Hardhat + OpenZeppelin |
| AI Layer | `frontend/src/services/ai.js` — free local engine (§8), provider seam for later |

## Smart contracts (§6)
- `core/DeFiNexusRegistry.sol` — AccessControl + Pausable protocol/strategy registry
- `core/DeFiNexusConfig.sol` — fees + 48h timelocked liquidation threshold
- `vaults/DeFiNexusVault.sol` — ERC-4626 vault, ReentrancyGuard + SafeERC20
- `strategies/BaseStrategy.sol` + `strategies/MockStrategy.sol` — adapter pattern
- `oracles/RiskOracle.sol` — on-chain risk scores, Chainlink-style read

## Data flow (request lifecycle, §1.2)
`UI action → Zustand/local state → services/* → (mock data | ethers → contract) → back to UI`

## What was intentionally simplified to stay free & runnable
- **NestJS + Postgres + Redis + Docker + Railway** → replaced by the frontend `services/` seam and mock/local data.
- **OpenAI** → replaced by a deterministic local insight engine (no key, no cost).
- **WalletConnect project ID** → replaced by direct MetaMask (`window.ethereum`) so no signup is needed.

Every one of these is a drop-in upgrade later; see the README "Graduating to the full stack".

## Upgrade path
1. Add `apps/api` (NestJS) implementing §5 endpoints; point `services/*` at `VITE_API_URL`.
2. Add Prisma schema (§4) + Postgres; move mock data into seed scripts.
3. Set `VITE_AI_PROVIDER`/`VITE_AI_KEY` and implement `services/ai.js → callProvider()`.
4. Deploy contracts to the 5 public testnets already configured in `hardhat.config.js`.
