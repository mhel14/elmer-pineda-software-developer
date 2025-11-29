# TokeNiMhel (TNM) - ERC-20 Token

A simple ERC-20 token smart contract built with Hardhat and OpenZeppelin, featuring minting capabilities and ownership controls.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Testing](#testing)
- [Deployment](#deployment)
- [Verification](#verification)
- [Interaction](#interaction)
- [Project Structure](#project-structure)

## 🎯 Overview

**TokeNiMhel** is an ERC-20 compliant token with:
- **Name**: TokeNiMhel
- **Symbol**: TNM
- **Decimals**: 18 (standard)
- **Initial Supply**: 1,000,000 TNM (configurable)

## ✨ Features

- ✅ **ERC-20 Standard**: Fully compliant with the ERC-20 token standard
- 🏭 **Minting**: Owner can mint new tokens
- 👑 **Ownable**: Access control for privileged operations
- 🔒 **Secure**: Built with OpenZeppelin's battle-tested contracts
- 🧪 **Tested**: Comprehensive unit tests included
- 📝 **Well-documented**: Inline comments and documentation

## 📦 Prerequisites

Before you begin, ensure you have:

- **Node.js** (v18 or higher)
- **pnpm** or **npm** or **yarn**
- **MetaMask** Web3 wallet
- **Sepolia ETH** for testnet deployment ([Get from faucet](https://sepoliafaucet.com/))
- **Alchemy** or **Infura** account for RPC access

## 🚀 Installation

1. **Clone the repository** (or navigate to the project directory):
   ```bash
   cd smart-contract-tier3
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

## ⚙️ Configuration

1. **Create a `.env` file** in the project root:
   ```bash
   cp .env.example .env
   ```

2. **Fill in your credentials**:
   ```env
   SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR-API-KEY
   PRIVATE_KEY=your_private_key_here_without_0x_prefix
   ETHERSCAN_API_KEY=your_etherscan_api_key
   ```

### Getting Your Credentials

- **Sepolia RPC URL**: Sign up at [Infura](https://www.infura.io/)
- **Private Key**: Export from MetaMask (Account Details → Export Private Key)
- **Etherscan API Key**: Get from [Etherscan](https://etherscan.io/myapikey)

## 💻 Usage

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

### Check Test Coverage

```bash
npx hardhat coverage
```

## 🧪 Testing

The project includes comprehensive tests covering:

- ✅ Deployment and initialization
- ✅ Token transfers
- ✅ Minting functionality
- ✅ Access control (owner-only operations)
- ✅ Edge cases and error handling

Run tests with:
```bash
npx hardhat test
```

## 🚢 Deployment

### Deploy to Sepolia Testnet

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Expected output**:
```
Deploying contracts with the account: 0xYourAddress
TokeNiMhel deployed to: 0xContractAddress
```

> 📝 **Important**: Save the deployed contract address for verification and interaction!

## ✅ Verification

Verify your contract on Etherscan:

```bash
npx hardhat verify --network sepolia <DEPLOYED_CONTRACT_ADDRESS> "1000000000000000000000000"
```

**Arguments explanation**:
- `<DEPLOYED_CONTRACT_ADDRESS>`: Your contract address from deployment
- `"1000000000000000000000000"`: Initial supply (1,000,000 tokens × 10^18 decimals)

## 🔗 Interaction

### Using Hardhat Console

1. **Open the console**:
   ```bash
   npx hardhat console --network sepolia
   ```

2. **Connect to your contract**:
   ```javascript
   const TokeNiMhel = await ethers.getContractFactory("TokeNiMhel");
   const token = await TokeNiMhel.attach("YOUR_CONTRACT_ADDRESS");
   const [owner] = await ethers.getSigners();
   ```

3. **Check balance**:
   ```javascript
   const balance = await token.balanceOf(owner.address);
   console.log(ethers.formatUnits(balance, 18), "TNM");
   ```

4. **Mint tokens** (owner only):
   ```javascript
   await token.mint(owner.address, ethers.parseUnits("500", 18));
   ```

5. **Transfer tokens**:
   ```javascript
   await token.transfer("0xRecipientAddress", ethers.parseUnits("10", 18));
   ```

### Common Operations

| Operation | Command |
|-----------|---------|
| Get token name | `await token.name()` |
| Get token symbol | `await token.symbol()` |
| Get total supply | `await token.totalSupply()` |
| Get decimals | `await token.decimals()` |
| Check balance | `await token.balanceOf(address)` |
| Transfer tokens | `await token.transfer(to, amount)` |
| Mint tokens | `await token.mint(to, amount)` |
| Get owner | `await token.owner()` |

## 📁 Project Structure

```
smart-contract-tier3/
├── contracts/
│   └── TokeNiMhel.sol      # Main ERC-20 token contract
├── scripts/
│   └── deploy.js           # Deployment script
├── test/
│   └── TokeNiMhel.js       # Unit tests
├── hardhat.config.js       # Hardhat configuration
├── package.json            # Project dependencies
├── .env                    # Environment variables (not committed)
├── .gitignore              # Git ignore rules
└── README.md               # This file
```


### Documentation
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [ERC-20 Token Standard](https://eips.ethereum.org/EIPS/eip-20)
- [Ethers.js Documentation](https://docs.ethers.org/)

### Tools
- [Sepolia Faucet](https://sepoliafaucet.com/) - Get test ETH
- [Sepolia Etherscan](https://sepolia.etherscan.io/) - View transactions
- [Infura](https://www.infura.io/) -  RPC provider

## 🔐 Security

- ✅ Uses OpenZeppelin's audited contracts
- ✅ Owner-only minting prevents unauthorized token creation
- ✅ Standard ERC-20 implementation
- ⚠️ Always test on testnet before mainnet deployment
- ⚠️ Never share your private keys or commit `.env` files

## 📄 License

ISC

## 👤 Author

Elmer Pineda

## Contributing

This is a personal project for technical assessment purposes.
