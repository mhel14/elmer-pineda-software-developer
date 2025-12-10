# Frontend Tier 1 - Ethereum Wallet Interface

A modern, responsive React application for interacting with Ethereum wallets and viewing blockchain data.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.2.0-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7.2.4-646CFF?logo=vite)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [API Integration](#-api-integration)
- [Development](#-development)
- [Building for Production](#-building-for-production)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## ✨ Features

### Core Functionality
- 🔗 **MetaMask Integration** - Seamless wallet connection with automatic network detection
- 💰 **Real-time Balance Display** - View your ETH balance with automatic updates
- 📜 **Transaction History** - Browse your last 10 transactions with detailed information
- 🪙 **ERC-20 Token Dashboard** - View and interact with custom tokens
- 🏭 **Token Minting** - Mint tokens if you're the contract owner
- 🔄 **Auto-refresh** - Manual refresh button for latest blockchain data

### User Experience
- 🎨 **Modern UI** - Beautiful glassmorphism design with gradient backgrounds
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- ⚡ **Fast Performance** - Optimized with Vite for lightning-fast development and builds
- 🔔 **Status Messages** - Clear success/error notifications with auto-dismiss
- 🌐 **Network Awareness** - Displays current network (Mainnet/Sepolia/etc.)

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.2.0 | UI framework |
| **TypeScript** | 5.9.3 | Type safety |
| **Vite** | 7.2.4 | Build tool & dev server |
| **Ethers.js** | 6.15.0 | Ethereum interactions |
| **Tailwind CSS** | 4.1.17 | Styling |
| **Lucide React** | 0.555.0 | Icon library |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** - v18.0.0 or higher ([Download](https://nodejs.org/))
- **pnpm** - v8.0.0 or higher (recommended) or npm
  ```bash
  npm install -g pnpm
  ```
- **MetaMask** - Browser extension ([Install](https://metamask.io/download/))
- **Sepolia ETH** - For testing ([Faucet](https://sepoliafaucet.com/))

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd project-dapp/frontend-tier1
```

### 2. Install Dependencies

Using pnpm (recommended):
```bash
pnpm install
```

Using npm:
```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root of `frontend-tier1`:

```bash
# Etherscan API Key (for fetching transactions)
VITE_ETHERSCAN_API_KEY=your_etherscan_api_key_here

# Token Contract Address (your deployed ERC-20 token)
VITE_TOKEN_CONTRACT_ADDRESS=0x65D9921Cd868bFA98a037a988bF3408F8e09097a
```

> **Note:** Get your Etherscan API key from [https://etherscan.io/apis](https://etherscan.io/apis)

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

---

## 🔐 Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `VITE_ETHERSCAN_API_KEY` | Etherscan API key for transaction data | Yes | `ABC123...` |
| `VITE_TOKEN_CONTRACT_ADDRESS` | Your ERC-20 token contract address | Yes | `0x65D9...` |

> **Security Note:** Never commit `.env` files to version control. The `.env` file is already in `.gitignore`.

---

## 💻 Usage

### Connecting Your Wallet

1. Click the **"Connect Wallet"** button
2. MetaMask will prompt you to approve the connection
3. Select the account you want to connect
4. Your wallet address and balance will be displayed

### Viewing Transactions

- Transaction history automatically loads after wallet connection
- Shows the last 10 transactions
- Click the transaction hash to view on Etherscan
- Displays transaction type (sent/received), amount, and timestamp

### Token Dashboard

- Automatically displays if you have the configured token
- Shows your token balance and symbol
- **Minting** (owner only):
  1. Enter the amount to mint
  2. Click "Mint"
  3. Approve the transaction in MetaMask
  4. Wait for confirmation

### Refreshing Data

Click the refresh button (🔄) to manually update:
- ETH balance
- Transaction history
- Token balance

---

## 📁 Project Structure

```
frontend-tier1/
├── public/              # Static assets
├── src/
│   ├── abis/           # Smart contract ABIs
│   │   └── TokenABI.ts
│   ├── assets/         # Images, icons
│   ├── components/     # React components
│   │   ├── ConnectWallet.tsx
│   │   ├── Header.tsx
│   │   ├── StatusMessage.tsx
│   │   ├── TokenDashboard.tsx
│   │   ├── TransactionList.tsx
│   │   └── WalletInfo.tsx
│   ├── hooks/          # Custom React hooks
│   │   ├── useToken.ts
│   │   ├── useTransactions.ts
│   │   └── useWallet.ts
│   ├── types/          # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/          # Utility functions
│   │   └── formatters.ts
│   ├── App.tsx         # Main application component
│   ├── index.css       # Global styles
│   └── main.tsx        # Application entry point
├── .env                # Environment variables (not in git)
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🔌 API Integration

### Etherscan API

The application uses the Etherscan API to fetch transaction history:

- **Endpoint:** `https://api-sepolia.etherscan.io/api`
- **Rate Limit:** 5 calls/second (free tier)
- **Documentation:** [Etherscan API Docs](https://docs.etherscan.io/)

**Supported Networks:**
- Ethereum Mainnet (chainId: 1)
- Sepolia Testnet (chainId: 11155111)

---

## 🔧 Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint to check code quality |

### Development Workflow

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Make changes** - The app will hot-reload automatically

3. **Check for errors:**
   ```bash
   npm run lint
   ```

4. **Build and test:**
   ```bash
   npm run build
   npm run preview
   ```

---

## 🏗️ Building for Production

### Build the Application

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Deployment Options

**Static Hosting (Recommended):**
- [Vercel](https://vercel.com/) - Zero config deployment
- [Netlify](https://www.netlify.com/) - Drag & drop deployment
- [GitHub Pages](https://pages.github.com/) - Free hosting

**Docker:**
See the [Docker documentation](../docker/README.md) for containerized deployment.

---

## 🐛 Troubleshooting

### MetaMask Not Detected

**Problem:** "MetaMask is not installed" error

**Solutions:**
1. Install [MetaMask browser extension](https://metamask.io/download/)
2. Refresh the page after installation
3. Ensure MetaMask is enabled in your browser

---

### Transactions Not Loading

**Problem:** Transaction list shows "No transactions found"

**Solutions:**
1. Verify your Etherscan API key in `.env`
2. Check if you're on the correct network (Sepolia/Mainnet)
3. Ensure the address has transaction history
4. Check browser console for API errors

---

### Connection Rejected

**Problem:** "Connection rejected" error

**Solutions:**
1. Click "Connect Wallet" again
2. Approve the connection in MetaMask
3. Check if MetaMask is locked
4. Try refreshing the page

---

### Token Dashboard Not Showing

**Problem:** Token dashboard doesn't appear

**Solutions:**
1. Verify `VITE_TOKEN_CONTRACT_ADDRESS` in `.env`
2. Ensure you're connected to the correct network
3. Check if the token contract is deployed
4. Verify the contract address is correct

---

### Build Errors

**Problem:** Build fails with TypeScript errors

**Solutions:**
1. Delete `node_modules` and reinstall:
   ```bash
   rm -rf node_modules pnpm-lock.yaml
   pnpm install
   ```
2. Clear Vite cache:
   ```bash
   rm -rf .vite
   ```
3. Ensure TypeScript version matches `package.json`

---

## 🤝 Contributing

This is a personal project for technical assessment purposes. However, suggestions and feedback are welcome!

---

## 📄 License

MIT License - see LICENSE file for details

---

## 👨‍💻 Author

**Elmer "Mhel" Pineda**

Crafted with ❤️ for Ardata Technical Assessment

---

## 🔗 Related Documentation

- [Backend Tier 2 README](../backend-tier2/README.md)
- [Smart Contract Tier 3 README](../smart-contract-tier3/README.md)
- [Docker Setup Guide](../docker/README.md)
- [Root README](../README.md)