# DeFi Nexus — Multi-Chain DeFi Yield Aggregator (Free / Runnable Edition)

A complete, **100% free**, **runnable-from-scratch** implementation of the *DeFi Nexus* blueprint on a
**Hardhat + React (Vite)** stack. No paid APIs, no cloud accounts, no credit card — everything runs on
your own machine against a local blockchain.

> This edition implements every **layer** of the blueprint (smart contracts, wallet, portfolio, yield,
> lending, risk engine, AI insights, multi-chain, state management) using only free & open-source tools.
> The heavy production backend (NestJS + Postgres + Redis + Docker + OpenAI) from the blueprint is
> represented by the frontend `src/services/` layer with local logic, so you can run the whole thing
> offline with zero cost and later swap in real services. See **"Graduating to the full stack"** below.

---

## 📦 What's inside

```
DeFi-Nexus/
├── contracts/          ← Hardhat project: the 5 smart contracts (§6 of blueprint)
│   ├── contracts/      ← Solidity source (core / vaults / strategies / oracles / mocks)
│   ├── scripts/        ← deploy.js (deploys + wires all contracts, exports addresses)
│   ├── test/           ← Hardhat/Chai tests
│   └── hardhat.config.js
├── frontend/           ← React 18 + Vite + ethers v6 + Zustand + recharts
│   └── src/
│       ├── pages/      ← 9 pages (Landing, Dashboard, Portfolio, Yield, Lending, Risk, AI, Activity, Settings)
│       ├── components/ ← reusable UI (§7.2)
│       ├── store/      ← Zustand stores (§11)
│       ├── services/   ← business logic layer (maps to blueprint API/services)
│       ├── config/     ← chains (§9) + deployed contract addresses
│       └── data/       ← mock protocols / tokens / yields
└── README.md           ← you are here
```

---

## ✅ Prerequisites (all free)

You need exactly **two** things installed: **Node.js** and the **MetaMask** browser extension.
Full step-by-step install instructions are in the next section — start there if you have nothing yet.

| Tool | Version | Cost | Why |
|------|---------|------|-----|
| Node.js + npm | 18 LTS or 20 LTS | Free | Runs Hardhat + Vite |
| MetaMask | latest | Free | Browser wallet to connect to the dApp |
| A code editor (VS Code) | latest | Free | Optional but recommended |

---

## 🚀 Install everything from scratch

### Step 1 — Install Node.js (includes npm)

**Windows / macOS:**
1. Go to <https://nodejs.org>
2. Download the **LTS** installer (green button).
3. Run it, click Next/Next/Finish (accept defaults).
4. Open a **new** terminal (PowerShell on Windows, Terminal on macOS) and verify:
   ```bash
   node -v      # should print v18.x or v20.x
   npm -v       # should print 9.x or 10.x
   ```

**Linux (Debian/Ubuntu):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v && npm -v
```

### Step 2 — Install MetaMask (browser wallet)
1. Go to <https://metamask.io/download/> and add the extension to Chrome/Firefox/Edge/Brave.
2. Create a wallet (write the seed phrase down — for local dev it doesn't hold real money).
3. Leave it installed; we'll connect it to the local chain later.

### Step 3 — Get this project onto your machine
If you received a `.zip`, unzip it. You should end up with a folder named `DeFi-Nexus`
containing `contracts/` and `frontend/`.

Open a terminal **inside** the `DeFi-Nexus` folder.

### Step 4 — Install the contracts dependencies
```bash
cd contracts
npm install
```
This downloads Hardhat + OpenZeppelin + plugins (free, ~1–2 min).

### Step 5 — Install the frontend dependencies
Open a **second** terminal in the `DeFi-Nexus` folder:
```bash
cd frontend
npm install
```
This downloads React, Vite, ethers, Zustand, recharts (free, ~1–2 min).

---

## ▶️ Run the project (3 terminals)

You'll run three things at once: (1) a local blockchain, (2) deploy the contracts, (3) the web app.

### Terminal A — Start the local blockchain
```bash
cd contracts
npx hardhat node
```
Leave this running. It prints **20 test accounts**, each with 10,000 fake ETH and a **private key**.
Copy the **first private key** — you'll import it into MetaMask.

### Terminal B — Deploy the smart contracts
In a new terminal:
```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```
This deploys all 5 contracts, wires them together, mints you some test tokens, and **automatically writes
the deployed addresses** to `frontend/src/config/deployed.json`. You'll see the addresses printed.

### Terminal C — Start the web app
```bash
cd frontend
npm run dev
```
Open the URL it prints (usually <http://localhost:5173>).

### Connect MetaMask to the local chain
1. Open MetaMask → network dropdown → **Add network manually**:
   - **Network name:** Hardhat Local
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency symbol:** ETH
2. Import a test account: MetaMask → account menu → **Import account** → paste the **first private key**
   from Terminal A. You now have 10,000 test ETH.
3. In the dApp click **Connect Wallet**. You're in! 🎉

You can now: view the **Dashboard**, browse **Yield** opportunities, **deposit/withdraw** into the ERC-4626
**Vault** on the Lending page, see your **Risk** score, generate free **AI** insights, and review **Activity**.

---

## 🧪 Run the tests (optional, proves the contracts work)
```bash
cd contracts
npx hardhat test
```

---

## 🌐 Using public testnets (still free, optional)
The app also ships configs for 5 free public testnets (Sepolia, Arbitrum/Base/Optimism Sepolia, Polygon Amoy).
To use them you only need free testnet ETH from a faucet (e.g. <https://sepoliafaucet.com>) and a free RPC
from <https://www.alchemy.com> or <https://infura.io> (free tier). Put the values in `contracts/.env`
(copy `.env.example`) and deploy with `--network sepolia`. **The local Hardhat chain needs none of this.**

---

## 🏗️ Graduating to the full blueprint stack (later, optional)
The frontend `src/services/*.js` files are written as a clean seam. To move to the full blueprint:
1. Stand up the NestJS API + Postgres + Redis (all free/open-source) using the blueprint's §4–§5.
2. Point each service file at `import.meta.env.VITE_API_URL` instead of local mock logic.
3. Add a real AI key in `frontend/.env` (`VITE_AI_PROVIDER`) — the AI service already has the hook.
Nothing else in the UI changes.

---

## 📁 Blueprint → this project map
| Blueprint layer | Where it lives here |
|---|---|
| §6 Smart Contracts | `contracts/contracts/**` |
| §7 Frontend Pages | `frontend/src/pages/**` |
| §7.2 UI Library | `frontend/src/components/**` |
| §8 AI Layer | `frontend/src/services/ai.js` |
| §9 Multi-Chain | `frontend/src/config/chains.js` |
| §10 Risk Engine | `frontend/src/services/risk.js` |
| §11 State (Zustand) | `frontend/src/store/**` |
| §5 API/Services | `frontend/src/services/**` |

---

## 🆓 License
MIT — do whatever you want. Built with only free, open-source software.
