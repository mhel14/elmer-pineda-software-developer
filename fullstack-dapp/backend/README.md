# ERC20 Token API Server

A TypeScript REST API server that fetches ERC20 token details from the Sepolia testnet via Infura.

## 📋 Features

- ✅ Fetch comprehensive token details (name, symbol, decimals, total supply)
- ✅ Get user token balance by address
- ✅ Retrieve recent Transfer events
- ✅ Full TypeScript support with comprehensive documentation
- ✅ Error handling and validation
- ✅ CORS enabled for frontend integration

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Infura account (get free API key at https://infura.io)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Infura Project ID:
   ```env
   INFURA_PROJECT_ID=your_infura_project_id_here
   PORT=3000
   TOKEN_CONTRACT_ADDRESS=0x65D9921Cd868bFA98a037a988bF3408F8e09097a
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   
   The server will start on `http://localhost:3000`

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## 📚 API Endpoints

### Health Check
```
GET /health
```
Returns server status.

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Get Token Details
```
GET /api/token/details
```
Fetches comprehensive information about the ERC20 token.

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "TokeNiMhel",
    "symbol": "TNM",
    "decimals": 18,
    "totalSupply": "1000000000000000000",
    "totalSupplyFormatted": "1.0",
    "contractAddress": "0x65D9921Cd868bFA98a037a988bF3408F8e09097a",
    "owner": "0x..."
  }
}
```

### Get User Balance
```
GET /api/token/balance/:address
```
Fetches the token balance for a specific Ethereum address.

**Parameters:**
- `address` (path) - Ethereum address

**Response:**
```json
{
  "success": true,
  "data": {
    "address": "0x...",
    "balance": "1000000000000000000",
    "balanceFormatted": "1.0",
    "symbol": "TNM"
  }
}
```

### Get Recent Transfers
```
GET /api/token/transfers?limit=10
```
Fetches recent Transfer events for the token.

**Query Parameters:**
- `limit` (optional) - Number of transfers to return (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "from": "0x0000000000000000000000000000000000000000",
      "to": "0x...",
      "amount": "1.0",
      "transactionHash": "0x...",
      "blockNumber": 12345
    }
  ],
  "count": 1
}
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── index.ts          # Environment configuration
│   ├── controllers/
│   │   └── tokenController.ts # Request handlers
│   ├── middleware/
│   │   └── errorHandler.ts   # Error handling middleware
│   ├── routes/
│   │   └── tokenRoutes.ts    # API route definitions
│   ├── services/
│   │   └── tokenService.ts   # Blockchain interaction logic
│   └── index.ts              # Main server file
├── .env.example              # Environment variables template
├── package.json              # Dependencies and scripts
└── tsconfig.json             # TypeScript configuration
```

## 🔧 How It Works

### 1. **Configuration** (`src/config/index.ts`)
   - Loads environment variables from `.env`
   - Validates required configuration
   - Provides Infura URL for blockchain connection

### 2. **Token Service** (`src/services/tokenService.ts`)
   - Uses `ethers.js` to interact with the blockchain
   - Connects to Sepolia testnet via Infura
   - Calls smart contract functions (name, symbol, balanceOf, etc.)
   - Formats blockchain data into human-readable format

### 3. **Controllers** (`src/controllers/tokenController.ts`)
   - Handle HTTP requests
   - Call appropriate service methods
   - Format responses as JSON
   - Handle errors gracefully

### 4. **Routes** (`src/routes/tokenRoutes.ts`)
   - Define API endpoints
   - Map URLs to controller functions

### 5. **Server** (`src/index.ts`)
   - Sets up Express application
   - Configures middleware (CORS, JSON parsing)
   - Mounts routes
   - Starts HTTP server

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `INFURA_PROJECT_ID` | Your Infura project ID | Yes |
| `PORT` | Server port (default: 3000) | No |
| `TOKEN_CONTRACT_ADDRESS` | ERC20 token contract address on Sepolia | Yes |

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server with auto-reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production server
- `npm run lint` - Run ESLint

### Testing the API

You can test the API using:

1. **Browser:** Visit `http://localhost:3000/api/token/details`
2. **cURL:**
   ```bash
   curl http://localhost:3000/api/token/details
   ```
3. **Postman:** Import the endpoints and test

## 🤝 Integration with Frontend

The frontend can call these endpoints:

```typescript
// Example: Fetch token details
const response = await fetch('http://localhost:3000/api/token/details');
const data = await response.json();
console.log(data.data.name); // "TokeNiMhel"

// Example: Get user balance
const address = '0x...';
const balanceResponse = await fetch(`http://localhost:3000/api/token/balance/${address}`);
const balanceData = await balanceResponse.json();
console.log(balanceData.data.balanceFormatted); // "1.0"
```

## 📝 Notes

- This API uses the Sepolia testnet (not mainnet)
- All blockchain calls are read-only (no transactions)
- Rate limits may apply based on your Infura plan
- CORS is configured to allow requests from `localhost:5173` (Vite) and `localhost:3000`

## 🐛 Troubleshooting

### "Missing required environment variable"
- Make sure you've created a `.env` file
- Check that `INFURA_PROJECT_ID` and `TOKEN_CONTRACT_ADDRESS` are set

### "Failed to fetch token details"
- Verify your Infura Project ID is correct
- Check that the token contract address is valid
- Ensure you have internet connection

### CORS errors
- Check that the frontend origin is listed in the CORS configuration
- Verify the server is running on the expected port

## 📄 License

MIT
