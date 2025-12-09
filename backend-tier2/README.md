# Backend Tier 2 - Ethereum Data API

A high-performance REST API server for fetching Ethereum blockchain data with Redis caching and PostgreSQL historical tracking.

![License](https://img.shields.io/badge/license-ISC-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript)
![Express](https://img.shields.io/badge/Express-5.2.1-000000?logo=express)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [API Endpoints](#-api-endpoints)
- [Caching Strategy](#-caching-strategy)
- [Development](#-development)
- [Production Deployment](#-production-deployment)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

This backend service provides a robust API for interacting with the Ethereum blockchain. It features intelligent caching with Redis for performance optimization and PostgreSQL for historical balance tracking.

**Key Capabilities:**
- Real-time blockchain data retrieval
- Smart caching to reduce RPC calls
- Historical balance tracking
- ERC-20 token information
- Modular, maintainable architecture

---

## ✨ Features

### Core Functionality
- 📊 **Real-time Blockchain Data** - Fetch current block numbers, gas prices, and balances
- ⚡ **Redis Caching** - Intelligent caching with configurable TTL
- 🗄️ **PostgreSQL Integration** - Track balance history over time
- 🪙 **ERC-20 Token Support** - Fetch token metadata and balances
- 🏗️ **Modular Architecture** - Clean separation of concerns (routes, services, controllers)

### Performance & Reliability
- 🚀 **Fast Response Times** - Redis caching reduces blockchain RPC calls
- 🔄 **Graceful Shutdown** - Proper cleanup of database and cache connections
- 🛡️ **Error Handling** - Comprehensive error handling and validation
- 📝 **TypeScript** - Full type safety throughout the codebase

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | Runtime environment |
| **TypeScript** | 5.9.3 | Type safety |
| **Express** | 5.2.1 | Web framework |
| **Ethers.js** | 6.16.0 | Ethereum interactions |
| **PostgreSQL** | 8.16.3 | Database for historical data |
| **Redis** | 5.10.0 | Caching layer |
| **CORS** | 2.8.5 | Cross-origin resource sharing |

---

## 🏛️ Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│      Express API Server         │
│  ┌──────────────────────────┐  │
│  │   Routes (blockChain)    │  │
│  └────────────┬─────────────┘  │
│               ▼                 │
│  ┌──────────────────────────┐  │
│  │  Services Layer          │  │
│  │  • ethersProvider        │  │
│  │  • database              │  │
│  │  • redis                 │  │
│  └─┬────────────────────┬───┘  │
└────┼────────────────────┼──────┘
     │                    │
     ▼                    ▼
┌──────────┐      ┌──────────────┐
│  Redis   │      │  PostgreSQL  │
│  Cache   │      │   Database   │
└──────────┘      └──────────────┘
     │
     ▼
┌──────────────────┐
│  Ethereum RPC    │
│  (Infura/Alchemy)│
└──────────────────┘
```

### Service Layers

1. **Routes** - HTTP endpoint definitions and request validation
2. **Services** - Business logic and external integrations
3. **Database** - PostgreSQL connection and queries
4. **Cache** - Redis operations and TTL management

---

## 📦 Prerequisites

### Required Software

- **Node.js** - v18.0.0 or higher ([Download](https://nodejs.org/))
- **PostgreSQL** - v12.0 or higher ([Download](https://www.postgresql.org/download/))
- **Redis** - v6.0 or higher ([Download](https://redis.io/download))
- **pnpm** - v8.0.0 or higher (recommended)
  ```bash
  npm install -g pnpm
  ```

### External Services

- **Infura** or **Alchemy** account for Ethereum RPC access
  - [Infura](https://infura.io/) - Free tier available
  - [Alchemy](https://www.alchemy.com/) - Alternative provider

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd project-dapp/backend-tier2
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

### 3. Set Up PostgreSQL

Create the database:
```bash
# Using the npm script
npm run db:setup

# Or manually
createdb eth_balances_db

# Or using psql
psql -U postgres -c "CREATE DATABASE eth_balances_db;"
```

### 4. Start Redis

```bash
# macOS (using Homebrew)
brew services start redis

# Linux (systemd)
sudo systemctl start redis

# Or run in foreground
redis-server
```

Verify Redis is running:
```bash
redis-cli ping
# Should return: PONG
```

### 5. Configure Environment Variables

Copy the example file:
```bash
cp .env.example .env
```

Edit `.env` with your configuration (see [Environment Variables](#-environment-variables))

### 6. Start the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

The API will be available at `http://localhost:4000`

---

## 🔐 Environment Variables

Create a `.env` file in the `backend-tier2` directory:

```bash
# Server Configuration
PORT=4000

# Ethereum RPC URL (Infura or Alchemy)
INFURA_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID

# Redis Configuration
REDIS_URL=redis://localhost:6379

# PostgreSQL Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/eth_balances_db
```

### Variable Details

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `PORT` | Server port | No (default: 4000) | `4000` |
| `INFURA_URL` | Ethereum RPC endpoint | Yes | `https://sepolia.infura.io/v3/abc123` |
| `REDIS_URL` | Redis connection string | Yes | `redis://localhost:6379` |
| `DATABASE_URL` | PostgreSQL connection string | Yes | `postgresql://user:pass@localhost:5432/db` |

> **Security Note:** Never commit `.env` files to version control.

---

## 🗄️ Database Setup

### Automatic Setup

The application automatically creates the required table on startup:

```sql
CREATE TABLE IF NOT EXISTS balance_history (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) NOT NULL,
    balance NUMERIC(78, 18) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_address ON balance_history(address);
CREATE INDEX IF NOT EXISTS idx_timestamp ON balance_history(timestamp);
```

### Manual Setup

If needed, you can manually create the table:

```bash
psql -d eth_balances_db -f schema.sql
```

### Database Schema

**Table: `balance_history`**

| Column | Type | Description |
|--------|------|-------------|
| `id` | SERIAL | Primary key |
| `address` | VARCHAR(42) | Ethereum address |
| `balance` | NUMERIC(78, 18) | ETH balance |
| `timestamp` | TIMESTAMP | Record creation time |

---

## 🔌 API Endpoints

### Base URL
```
http://localhost:4000/api
```

### Endpoints

#### 1. Get Wallet Info
```http
GET /api/wallet-info/:address
```

**Description:** Fetch comprehensive wallet information including balance, current block, and gas price.

**Parameters:**
- `address` (path) - Ethereum address (0x...)

**Response:**
```json
{
  "balance": "1.234567890123456789",
  "blockNumber": 12345678,
  "gasPrice": "0.000000025"
}
```

**Example:**
```bash
curl http://localhost:4000/api/wallet-info/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

---

#### 2. Get Block Number
```http
GET /api/block-number
```

**Description:** Get the current Ethereum block number.

**Response:**
```json
{
  "blockNumber": 12345678
}
```

**Caching:** 12 seconds TTL

---

#### 3. Get Wallet Balance
```http
GET /api/wallet-balance/:address
```

**Description:** Fetch ETH balance for a specific address.

**Parameters:**
- `address` (path) - Ethereum address

**Response:**
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "balance": "1.234567890123456789"
}
```

---

#### 4. Get Balance History
```http
GET /api/wallet-balance-history/:address
```

**Description:** Retrieve historical balance records for an address.

**Parameters:**
- `address` (path) - Ethereum address

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "balance": "1.234567890123456789",
      "timestamp": "2024-12-09T10:30:00.000Z"
    }
  ]
}
```

---

#### 5. Get Token Info
```http
GET /api/token-info/:address
```

**Description:** Fetch ERC-20 token information.

**Parameters:**
- `address` (path) - Token contract address

**Response:**
```json
{
  "tokenInfo": {
    "balance": "1000.0",
    "symbol": "TNM",
    "name": "TokeNiMhel",
    "totalSupply": "1000000.0",
    "ownerAddress": "0x..."
  }
}
```

---

#### 6. Health Check
```http
GET /health
```

**Description:** Server health check endpoint.

**Response:**
```json
{
  "message": "OK"
}
```

---

### Error Responses

All endpoints return errors in this format:

```json
{
  "error": "Error message description"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `400` - Bad Request (invalid address, etc.)
- `500` - Internal Server Error

---

## ⚡ Caching Strategy

### Redis Cache Implementation

The application uses intelligent caching to minimize blockchain RPC calls:

| Data Type | Cache Key | TTL | Purpose |
|-----------|-----------|-----|---------|
| Block Number | `block_number` | 12s | Reduce frequent block queries |
| Gas Price | `gas_price` | 15s | Cache volatile gas data |

### Cache Flow

```
1. Request arrives
2. Check Redis cache
3. If HIT → Return cached data
4. If MISS → Fetch from blockchain
5. Store in cache with TTL
6. Return fresh data
```

### Benefits

- **Reduced RPC Calls** - Fewer requests to Infura/Alchemy
- **Faster Response Times** - Cache hits return instantly
- **Cost Savings** - Stay within free tier limits
- **Better UX** - Consistent performance

---

## 🔧 Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run production build |
| `npm run db:setup` | Create PostgreSQL database |

### Development Workflow

1. **Start dependencies:**
   ```bash
   # Terminal 1: Redis
   redis-server
   
   # Terminal 2: PostgreSQL (if not running as service)
   postgres -D /usr/local/var/postgres
   ```

2. **Start the dev server:**
   ```bash
   npm run dev
   ```

3. **Test endpoints:**
   ```bash
   # Health check
   curl http://localhost:4000/health
   
   # Get block number
   curl http://localhost:4000/api/block-number
   ```

4. **Monitor logs:**
   - Server startup messages
   - Cache hit/miss logs
   - Database connection status

---

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

### Run Production Server

```bash
npm start
```

### Environment Considerations

**Production Checklist:**
- ✅ Use production database credentials
- ✅ Set `NODE_ENV=production`
- ✅ Use managed Redis (e.g., Redis Cloud, AWS ElastiCache)
- ✅ Use managed PostgreSQL (e.g., AWS RDS, Heroku Postgres)
- ✅ Enable HTTPS
- ✅ Set up monitoring and logging
- ✅ Configure rate limiting
- ✅ Use environment-specific RPC URLs

### Docker Deployment

See the [Docker documentation](../docker/README.md) for containerized deployment.

---

## 🐛 Troubleshooting

### Redis Connection Failed

**Problem:** `Redis client error: ECONNREFUSED`

**Solutions:**
1. Ensure Redis is running:
   ```bash
   redis-cli ping
   ```
2. Check `REDIS_URL` in `.env`
3. Start Redis:
   ```bash
   redis-server
   ```

---

### PostgreSQL Connection Error

**Problem:** `failed to start server: database connection error`

**Solutions:**
1. Verify PostgreSQL is running:
   ```bash
   psql -l
   ```
2. Check `DATABASE_URL` in `.env`
3. Ensure database exists:
   ```bash
   npm run db:setup
   ```
4. Verify credentials and permissions

---

### Infura Rate Limit

**Problem:** `429 Too Many Requests`

**Solutions:**
1. Increase Redis cache TTL
2. Upgrade Infura plan
3. Switch to Alchemy
4. Implement request queuing

---

### TypeScript Compilation Errors

**Problem:** Build fails with type errors

**Solutions:**
1. Clean and reinstall:
   ```bash
   rm -rf node_modules dist
   pnpm install
   ```
2. Check TypeScript version matches `package.json`
3. Verify `tsconfig.json` is correct

---

### Port Already in Use

**Problem:** `EADDRINUSE: address already in use :::4000`

**Solutions:**
1. Change `PORT` in `.env`
2. Kill the process using port 4000:
   ```bash
   lsof -ti:4000 | xargs kill -9
   ```

---

## 📊 Monitoring

### Health Check

```bash
curl http://localhost:4000/health
```

### Redis Monitoring

```bash
redis-cli monitor
```

### Database Monitoring

```sql
-- Check active connections
SELECT * FROM pg_stat_activity WHERE datname = 'eth_balances_db';

-- Check table size
SELECT pg_size_pretty(pg_total_relation_size('balance_history'));
```

---

## 🤝 Contributing

This is a personal project for technical assessment purposes.

---

## 📄 License

ISC License

---

## 👨‍💻 Author

**Elmer "Mhel" Pineda**

Crafted with ❤️ for Ardata Technical Assessment

---

## 🔗 Related Documentation

- [Frontend Tier 1 README](../frontend-tier1/README.md)
- [Smart Contract Tier 3 README](../smart-contract-tier3/README.md)
- [Docker Setup Guide](../docker/README.md)
- [Root README](../README.md)
