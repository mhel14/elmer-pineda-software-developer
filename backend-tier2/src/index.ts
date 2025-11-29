import express, { Request, Response, NextFunction } from 'express';
import { CONFIG } from './config';
import { createCacheService } from './services/cache.service';
import { createDatabaseService } from './services/database.service';
import { createEthereumService } from './services/ethereum.service';
import { createEthRoutes } from './routes/eth.routes';

/**
 * Setup and start the application
 */
const startApp = () => {
    const app = express();

    // Initialize services (Dependency Injection)
    const cache = createCacheService();
    const db = createDatabaseService();
    const ethereumService = createEthereumService(cache, db);

    // Setup Middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Request logging
    app.use((req: Request, res: Response, next: NextFunction) => {
        console.log(`📨 ${req.method} ${req.path}`);
        next();
    });

    // CORS
    app.use((req: Request, res: Response, next: NextFunction) => {
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Headers', 'Content-Type');
        next();
    });

    // Setup Routes
    app.use('/api', createEthRoutes(ethereumService, db));

    // Root endpoint
    app.get('/', (req: Request, res: Response) => {
        res.json({
            message: 'Ethereum Data API',
            version: '0.0.1',
            author: 'Mhel Pineda',
            endpoints: {
                health: 'GET /api/health',
                accountData: 'GET /api/eth/account/:address',
                balanceHistory: 'GET /api/eth/account/:address/history?limit=10',
            },
            example: {
                url: '/api/eth/account/0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
                description: 'Get account data for Vitalik Buterin\'s address',
            },
        });
    });

    // Error Handling
    app.use((req: Request, res: Response) => {
        res.status(404).json({
            success: false,
            error: 'Route not found',
            message: `Cannot ${req.method} ${req.path}`,
        });
    });

    app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
        console.error('❌ Unhandled error:', err);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: err.message,
        });
    });

    // Start Server
    const port = CONFIG.PORT;
    const server = app.listen(port, () => {
        console.log('');
        console.log('🚀 Ethereum Data API Started!');
        console.log('================================');
        console.log(`📡 Server running on http://localhost:${port}`);
        console.log('');
        console.log('📚 Available endpoints:');
        console.log(`   GET  http://localhost:${port}/api/health`);
        console.log(`   GET  http://localhost:${port}/api/eth/account/:address`);
        console.log(`   GET  http://localhost:${port}/api/eth/account/:address/history`);
        console.log('');
        console.log('🧪 Example request:');
        console.log(`   curl http://localhost:${port}/api/eth/account/0x742d35Cc6634C0532925a3b844Bc454e4438f44e`);
        console.log('');
    });

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
        console.log('\n🛑 Shutting down gracefully...');
        await cache.close();
        await db.close();
        server.close(() => {
            process.exit(0);
        });
    });
};

// Start the application
startApp();
