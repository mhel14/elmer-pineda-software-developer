# Ethereum Data API

A REST API built with Node.js, TypeScript, and Express that fetches Ethereum blockchain data including gas prices, block numbers, and account balances. Features Redis caching for performance optimization and PostgreSQL for historical balance tracking.

**Author:** Mhel Pineda  
**Version:** 0.0.1

## Features

- 🔗 **Ethereum Network Integration**: Fetch real-time data from Ethereum Sepolia testnet via Infura
- 💰 **Account Balance Queries**: Get ETH balance for any Ethereum address
- ⛽ **Gas Price Information**: Retrieve current network gas prices
- 📊 **Block Number Tracking**: Access the latest Ethereum block number
- 🗄️ **Historical Data**: Store and retrieve balance history with PostgreSQL
- ⚡ **Redis Caching**: Optimized performance with intelligent caching
- 🏗️ **Modular Architecture**: Clean separation of concerns with services, controllers, and routes
- 🔒 **Type-Safe**: Built with TypeScript for enhanced code quality

## Tech Stack

- **Runtime**: Node.js v20+
- **Language**: TypeScript
- **Framework**: Express.js
- **Blockchain**: Ethers.js v6
- **Database**: PostgreSQL
- **Cache**: Redis
- **Environment**: dotenv

## Project Structure

```
src/
├── config/              # Configuration and environment variables
├── controllers/         # Request handlers
├── routes/              # API route definitions
├── services/            # Business logic layer
│   ├── cache.service.ts
│   ├── database.service.ts
│   └── ethereum.service.ts
├── types/               # TypeScript interfaces
└── index.ts             # Application entry point
```

## Prerequisites

Before running this application, ensure you have the following installed:

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **PostgreSQL** - [Download](https://www.postgresql.org/download/)
3. **Redis** - Installation instructions below
4. **Infura Account** (free) - [Sign up](https://infura.io/)

### Installing Redis

**macOS:**
```bash
brew install redis
brew services start redis
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install redis-server
sudo service redis-server start
```

**Windows:**
Download from [Redis.io](https://redis.io/download) or use WSL

## Setup Instructions

### 1. Clone the Repository

```bash
cd be-tier2
```

### 2. Install Dependencies

```bash
pnpm install
# or
npm install
```

### 3. Create PostgreSQL Database

```bash
createdb ethereum_sepolia_db_tier2
```

Or using PostgreSQL CLI:
```sql
CREATE DATABASE ethereum_sepolia_db_tier2;
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Infura Configuration
INFURA_PROJECT_ID=your_infura_project_id_here

# Redis Configuration
REDIS_URL=redis://localhost:6379

# PostgreSQL Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/ethereum_sepolia_db_tier2

# Server Configuration
PORT=3000
```

**Getting an Infura Project ID:**
1. Sign up at [infura.io](https://infura.io/)
2. Create a new project
3. Copy your Project ID from the dashboard

### 5. Build the Project

```bash
npm run build
```

### 6. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check
```http
GET /api/health
```

**Response:**
```json
{
  "success": true,
  "message": "Ethereum API is running",
  "timestamp": "2025-11-29T06:44:11.000Z"
}
```

### Get Account Data
```http
GET /api/eth/account/:address
```

**Parameters:**
- `address` - Ethereum address (e.g., `0x742d35Cc6634C0532925a3b844Bc454e4438f44e`)

**Response:**
```json
{
  "success": true,
  "data": {
    "address": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    "balance": "1.234567890123456789",
    "balanceWei": "1234567890123456789",
    "gasPrice": "25.5",
    "gasPriceWei": "25500000000",
    "blockNumber": 7234567,
    "timestamp": "2025-11-29T06:44:11.000Z"
  }
}
```

### Get Balance History
```http
GET /api/eth/account/:address/history?limit=10
```

**Parameters:**
- `address` - Ethereum address
- `limit` (optional) - Number of records to retrieve (default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "address": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    "history": [
      {
        "id": 1,
        "address": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
        "balance": "1.234567890123456789",
        "block_number": 7234567,
        "created_at": "2025-11-29T06:44:11.000Z"
      }
    ]
  }
}
```

### Root Endpoint
```http
GET /
```

Returns API information and available endpoints.

## Example Usage

### Using cURL

```bash
# Get account data
curl http://localhost:3000/api/eth/account/0x742d35Cc6634C0532925a3b844Bc454e4438f44e

# Get balance history
curl http://localhost:3000/api/eth/account/0x742d35Cc6634C0532925a3b844Bc454e4438f44e/history?limit=5

# Health check
curl http://localhost:3000/api/health
```

### Using JavaScript/Fetch

```javascript
const response = await fetch('http://localhost:3000/api/eth/account/0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
const data = await response.json();
console.log(data);
```

## Caching Strategy

The API implements intelligent caching to optimize performance:

- **Gas Price**: Cached for 30 seconds
- **Block Number**: Cached for 30 seconds

Cache hits are logged with `✨ Cache hit` and misses with `❌ Cache miss`.

## Development

### Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm run dev` - Run in development mode with auto-reload
- `npm start` - Run the compiled application

### Architecture Pattern

This project follows the **Service-Controller** pattern:

- **Services**: Handle business logic and external integrations (Ethereum, Database, Cache)
- **Controllers**: Handle HTTP requests/responses and input validation
- **Routes**: Map URLs to controller methods
- **Config**: Centralized configuration management
- **Types**: Shared TypeScript interfaces

## Troubleshooting

### Port 3000 already in use
```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9
```

### Redis connection error
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Start Redis if not running
brew services start redis  # macOS
sudo service redis-server start  # Linux
```

### PostgreSQL connection error
- Verify your `DATABASE_URL` in `.env`
- Ensure PostgreSQL is running
- Check that the database exists

### Module resolution errors
- Run `npm run build` after making changes
- Ensure `tsconfig.json` is properly configured

## License

ISC

## Contributing

This is a personal project for technical assessment purposes.
