# ERC20 Token Scanner & Minting dApp

A full-stack decentralized application for interacting with ERC20 tokens on the Sepolia testnet. Features include wallet connection, token minting, balance tracking, and token exploration.

## 🚀 Features

- **Wallet Integration**: Connect via MetaMask
- **Token Minting**: Mint custom ERC20 tokens (owner only)
- **Real-time Updates**: Live balance and transaction tracking
- **Token Explorer**: Search and view details of any ERC20 token on Sepolia
- **Transaction History**: Monitor token transfers in real-time

## 📁 Project Structure

```
fs-dapp/
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── abis/          # Smart contract ABIs
│   │   └── utils/         # Helper functions
│   └── .env              # Frontend environment variables
│
└── backend/           # Express + TypeScript API
    ├── src/
    │   ├── controllers/   # Request handlers
    │   ├── routes/        # API routes
    │   ├── services/      # Blockchain interaction logic
    │   ├── middleware/    # Error handling
    │   └── config/        # Configuration
    └── .env              # Backend environment variables
```

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Ethers.js v6** - Ethereum library
- **Tailwind CSS v4** - Styling
- **Lucide React** - Icons

### Backend
- **Express** - Web framework
- **TypeScript** - Type safety
- **Ethers.js v6** - Blockchain interaction
- **CORS** - Cross-origin support
- **Infura** - Ethereum node provider

## 📋 Prerequisites

- **Node.js** v18 or higher
- **npm** or **pnpm**
- **MetaMask** browser extension
- **Infura API Key** ([Get one here](https://infura.io/))
- **Sepolia ETH** for gas fees ([Faucet](https://sepoliafaucet.com/))

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd fs-dapp
```

### 2. Backend Setup

```bash
cd backend
pnpm install or npm install
```

Create `.env` file in the `backend` directory:
```env
PORT=4000
INFURA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
TOKEN_CONTRACT_ADDRESS=0xYourTokenContractAddress
```

### 3. Frontend Setup

```bash
cd frontend
pnpm install or npm install
```

Create `.env` file in the `frontend` directory:
```env
VITE_BACKEND_SERVER_API_URL=http://localhost:4000
```

## 🚀 Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
Server runs on `http://localhost:4000`

### Start Frontend
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173` (or next available port)

## 📝 Usage

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **View Token Balance**: Your token balance displays automatically
3. **Mint Tokens**: Enter amount and click "Mint" (owner only)
4. **Search Tokens**: Enter any ERC20 contract address to view details
5. **Monitor Transfers**: Real-time updates for token transfers

## 🔧 Available Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production build

### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🌐 API Endpoints

- `GET /health` - Health check
- `GET /api` - API information
- `GET /api/token/details` - Get default token details
- `GET /api/token/details/:address` - Get specific token details
- `GET /api/token/balance/:address` - Get user token balance
- `GET /api/token/transfers` - Get recent transfer events

## 🔐 Environment Variables

### Backend (.env)
| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `INFURA_URL` | Infura Sepolia endpoint | `https://sepolia.infura.io/v3/...` |
| `TOKEN_CONTRACT_ADDRESS` | Your ERC20 token address | `0x...` |

### Frontend (.env)
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_BACKEND_SERVER_API_URL` | Backend API URL | `http://localhost:4000` |

## 🔒 Security Notes

- Never commit `.env` files to version control
- Keep your Infura API key private
- Only use Sepolia testnet for development
- Verify contract addresses before interacting


**Backend errors?**
- Verify `.env` variables are set correctly
- Check Infura API key is valid
- Ensure contract address is deployed on Sepolia

**CORS errors?**
- Backend automatically allows all localhost ports
- Check backend is running on correct port

## 📄 License

MIT

## Contributing

This is a personal project for technical assessment purposes.

## 👨‍💻 Author

Crafted with ❤️ by **Mhel**
