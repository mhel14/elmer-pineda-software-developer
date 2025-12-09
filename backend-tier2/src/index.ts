import express, { type Request, type Response } from "express";
import dotenv from "dotenv"
import cors from 'cors'
import { initProvider } from "./services/ethersProviderService.js";

import blockchainRoutes from "./routes/blockChainRoutes.js";
import { closeRedis, initRedis } from "./services/RedisService.js";
import { closeDatabase, createBalanceHistoryTable, initDatabase } from "./services/databaseService.js";

dotenv.config()

const PORT = process.env.PORT || 4001
const app = express();
app.use(cors())
app.use(express.json())

const startServer = async () => {

  try {
    await initRedis();
    console.log('✓ Redis connected');

    initDatabase();
    await createBalanceHistoryTable();
    console.log('✓ PostgreSQL connected and table created');

    initProvider({
      rpcUrl: process.env.INFURA_URL || '',
    })
    console.log('✓ Ethers provider initialized');

    app.use('/api', blockchainRoutes)
    app.get("/health", (_, res) => {
      return res.status(200).json({ message: "OK" });
    });


    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    const shutdown = async () => {
      console.log('Shutting down server...');

      server.close(async () => {
        await closeRedis()
        await closeDatabase()
        console.log('✓ All connections closed');
        process.exit(0);
      })

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('Forcing shutdown...');
        process.exit(1);
      }, 10000);
    }

    // Graceful shutdown
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error) {
    console.error("failed to start server: ", error)
    process.exit(1)
  }
}

startServer()