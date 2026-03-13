# ⬡ Mintogram — Multi-Chain Token Platform

Deploy tokens, bridge assets, and manage your Web3 portfolio across Ethereum, Solana, BNB Chain, and Polygon.

---

## 🗂 Project Structure

```
mintogram/
├── frontend/          # React + Vite + wagmi (wallet connect, bridge UI)
│   └── src/
│       ├── pages/     # Dashboard, Bridge, CreateToken, Portfolio
│       ├── hooks/     # useBridge.js, useTokenDeploy.js
│       ├── config/    # wagmi.js (chain + connector setup)
│       └── utils/     # api.js (calls to backend)
│
├── backend/           # Node.js + Express API
│   └── src/
│       ├── routes/    # /api/bridge, /api/tokens, /api/portfolio, /api/gas
│       ├── config/    # chains.js (ethers providers per chain)
│       └── index.js   # Server entry point
│
├── contracts/         # Solidity smart contracts (Hardhat)
│   └── src/
│       ├── MintogramToken.sol   # ERC-20 with mint/burn/pause
│       └── MintogramBridge.sol  # LayerZero OFT cross-chain bridge
│
├── .env.example       # All required environment variables
├── deploy-gcloud.sh   # One-command Google Cloud deployment
└── package.json       # Root workspace (runs all packages)
```

---

## ⚡ Quick Start (Local Development)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/mintogram.git
cd mintogram
cp .env.example .env
# Fill in your .env values (Alchemy key, RPC URLs, etc.)
npm install
```

### 2. Start Dev Servers

```bash
npm run dev
# Frontend → http://localhost:5173
# Backend  → http://localhost:4000
```

### 3. Compile & Deploy Contracts (Testnet first!)

```bash
cd contracts
npm install
npm run compile

# Deploy to Goerli testnet (free ETH from faucet.goerli.net)
npm run deploy
```

### 4. Update Bytecode in Frontend

After compiling contracts, copy the bytecode:
```bash
# Copy from: contracts/artifacts/src/MintogramToken.sol/MintogramToken.json
# Paste into: frontend/src/abi/MintogramToken.bytecode.js
```

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Where to get it |
|---|---|
| `RPC_ETHEREUM` | [Alchemy](https://alchemy.com) — free tier |
| `RPC_BNB` | `https://bsc-dataseed.binance.org` (free) |
| `RPC_POLYGON` | [Alchemy](https://alchemy.com) — free tier |
| `VITE_WALLETCONNECT_PROJECT_ID` | [cloud.walletconnect.com](https://cloud.walletconnect.com) |
| `DEPLOYER_PRIVATE_KEY` | Export from MetaMask (use a dedicated hot wallet!) |
| `DATABASE_URL` | Google Cloud SQL or local Postgres |

---

## ☁️ Deploy to Google Cloud (using your $350k credits)

```bash
# Install gcloud CLI first: https://cloud.google.com/sdk/docs/install
gcloud auth login
gcloud projects create mintogram-app

chmod +x deploy-gcloud.sh
./deploy-gcloud.sh
```

**Estimated monthly cost:**
| Service | Cost |
|---|---|
| Cloud Run (backend) | ~$10–50/mo (scales to zero) |
| Cloud Storage (frontend) | ~$1–5/mo |
| Cloud SQL (Postgres) | ~$7/mo |
| **Total** | **~$20–60/mo** |

Your **$350,000 credits** will last **years** at this burn rate.

---

## 🌉 Setting Up Real LayerZero Bridge

After deploying `MintogramBridge.sol` on two chains:

```javascript
// Link the two bridge contracts (run once per chain pair)
// On Ethereum:
await bridgeEth.setTrustedRemote(
  109, // Polygon LayerZero chain ID
  ethers.solidityPacked(['address','address'], [bridgePolygon.address, bridgeEth.address])
);

// On Polygon:
await bridgePoly.setTrustedRemote(
  101, // Ethereum LayerZero chain ID
  ethers.solidityPacked(['address','address'], [bridgeEth.address, bridgePoly.address])
);
```

Full docs: https://layerzero.gitbook.io/docs/evm-guides/master/set-trusted-remotes

---

## 🗺 Roadmap

| Phase | Status | Description |
|---|---|---|
| 1 | ✅ Done | Landing page |
| 2 | ✅ Done | UI Dashboard + mock data |
| 3 | ✅ Done | Real wallet connect (ethers.js + Phantom) |
| 4 | ✅ Done | Backend API + smart contracts + GCP deploy |
| 5 | 🔜 Next | ERC-20 token list per wallet, token transfer UI |
| 6 | 🔜 | Real LayerZero bridge (after contract deploy) |
| 7 | 🔜 | Solana token creator (SPL) |
| 8 | 🔜 | Analytics dashboard + gas tracker |

---

## 🤝 Continuing with Claude Code

This project was scaffolded with Claude. To continue:

```bash
# Install Claude Code
npm install -g @anthropic-ai/claude-code

# Open the project
cd mintogram
claude
```

Good prompts to continue with:
- *"Add ERC-20 token list to the portfolio page using the wallet address"*
- *"Wire up the real LayerZero bridge after I give you the contract addresses"*
- *"Add a Solana SPL token creator using @solana/web3.js"*
- *"Set up the PostgreSQL schema for bridge transaction history"*
- *"Add WalletConnect QR modal to the connect flow"*

---

## 📄 License

MIT — built with ❤️ on Mintogram
