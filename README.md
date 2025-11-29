# Ardata Tech Exams - DApp Projects

A comprehensive monorepo containing four Ethereum-based projects demonstrating full-stack blockchain development skills, from smart contracts to frontend interfaces.

**Author:** Elmer "Mhel" Pineda

---

## 📁 Repository Structure

```
project-dapp/
├── frontend-tier1/          # Ethereum Wallet Interface
├── backend-tier2/           # Ethereum Data API
├── smart-contract-tier3/    # ERC-20 Token Smart Contract
└── fullstack-dapp/          # Full-Stack Token Scanner & Minting dApp
```

---

## 🚀 Projects Overview

### 1. **Frontend Tier 1** - Ethereum Wallet Interface

A React-based web interface for connecting to Ethereum wallets and viewing account information.

**Features:**
- 🔗 MetaMask wallet connection
- 💰 ETH balance display
- 📜 Transaction history (last 10 transactions)
- 💸 Transfer Sepolia ETH functionality

**Tech Stack:** React 19, TypeScript, Vite, Ethers.js v6, Tailwind CSS v4

**Quick Start:**
```bash
cd frontend-tier1
pnpm install
npm run dev
```

📖 [Full Documentation](./frontend-tier1/README.md)

---

### 2. **Backend Tier 2** - Ethereum Data API

A REST API server that fetches Ethereum blockchain data with caching and historical tracking.

**Features:**
- 📊 Real-time Ethereum data (gas prices, block numbers, balances)
- ⚡ Redis caching for performance
- 🗄️ PostgreSQL for historical balance tracking
- 🏗️ Modular architecture (services, controllers, routes)

**Tech Stack:** Node.js, TypeScript, Express, Ethers.js v6, PostgreSQL, Redis

**Quick Start:**
```bash
cd backend-tier2

# Setup PostgreSQL database
createdb ethereum_sepolia_db_tier2

# Install dependencies
pnpm install

# Configure .env (see backend-tier2/README.md)
# Build and run
npm run build
npm run dev
```

📖 [Full Documentation](./backend-tier2/README.md)

---

### 3. **Smart Contract Tier 3** - TokeNiMhel (TNM) ERC-20 Token

A secure ERC-20 token smart contract built with Hardhat and OpenZeppelin.

**Features:**
- ✅ ERC-20 compliant token
- 🏭 Minting capabilities (owner only)
- 👑 Ownership controls
- 🧪 Comprehensive unit tests

**Tech Stack:** Solidity, Hardhat, OpenZeppelin, Ethers.js

**Quick Start:**
```bash
cd smart-contract-tier3
pnpm install

# Configure .env with your Sepolia RPC URL and private key
# Compile
npx hardhat compile

# Test
npx hardhat test

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

📖 [Full Documentation](./smart-contract-tier3/README.md)

---

### 4. **Full-Stack DApp** - ERC20 Token Scanner & Minting

A complete decentralized application combining frontend, backend, and smart contracts.

**Features:**
- 🔗 MetaMask wallet integration
- 🏭 Mint custom ERC20 tokens (owner only)
- 🔍 Token explorer (search any ERC20 token on Sepolia)
- 📊 Real-time balance and transaction tracking
- 💸 Token transfer functionality

**Tech Stack:**
- **Frontend:** React 19, TypeScript, Vite, Ethers.js v6, Tailwind CSS v4
- **Backend:** Express, TypeScript, Ethers.js v6, CORS

**Quick Start:**
```bash
# Backend
cd fullstack-dapp/backend
pnpm install
# Configure .env with Infura URL and token contract address
npm run dev

# Frontend (in a new terminal)
cd fullstack-dapp/frontend
pnpm install
# Configure .env with backend API URL
npm run dev
```

📖 [Full Documentation](./fullstack-dapp/README.md)

---

## 🛠️ Common Prerequisites

All projects require:
- **Node.js** v18 or higher
- **pnpm** or **npm**
- **MetaMask** browser extension
- **Sepolia ETH** ([Get from faucet](https://sepoliafaucet.com/))

Additional requirements by project:
- **Backend Tier 2:** PostgreSQL, Redis
- **Smart Contract Tier 3:** Infura/Alchemy account
- **Full-Stack DApp:** Infura account

---

## 📦 Installation

### Clone the Repository
```bash
git clone <repository-url>
cd project-dapp
```

### Install Dependencies for All Projects
```bash
# Frontend Tier 1
cd frontend-tier1 && pnpm install && cd ..

# Backend Tier 2
cd backend-tier2 && pnpm install && cd ..

# Smart Contract Tier 3
cd smart-contract-tier3 && pnpm install && cd ..

# Full-Stack DApp
cd fullstack-dapp/backend && pnpm install && cd ..
cd fullstack-dapp/frontend && pnpm install && cd ../..
```

---

## 🔧 Environment Configuration

Each project requires its own `.env` file. See individual project READMEs for specific configuration details:

- [Frontend Tier 1 .env](./frontend-tier1/README.md#installation)
- [Backend Tier 2 .env](./backend-tier2/README.md#4-configure-environment-variables)
- [Smart Contract Tier 3 .env](./smart-contract-tier3/README.md#️-configuration)
- [Full-Stack DApp .env](./fullstack-dapp/README.md#2-backend-setup)

---

## 🎯 Project Progression

These projects demonstrate progressive complexity:

1. **Tier 1 (Frontend):** Basic blockchain interaction - wallet connection and data display
2. **Tier 2 (Backend):** API development with caching and database integration
3. **Tier 3 (Smart Contract):** Smart contract development, testing, and deployment
4. **Full-Stack DApp:** Integration of all components into a complete dApp



---

## 👨‍💻 Author

**Elmer "Mhel" Pineda**

Crafted with ❤️ for Ardata Technical Assessment

---

## 🤝 Contributing

These are personal projects for technical assessment purposes.
