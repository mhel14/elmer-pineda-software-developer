import express, { Application } from 'express';
import cors from 'cors';
import { config, validateConfig } from './config';
import tokenRoutes from './routes/tokenRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

function createApp(): Application {
	const app = express();

	// MIDDLEWARE CONFIG
	app.use(cors({
		origin: (origin, callback) => {
			// Allow requests with no origin (like mobile apps, Postman, or curl)
			if (!origin) {
				return callback(null, true);
			}

			// Allow any localhost or 127.0.0.1 origin regardless of port
			if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
				return callback(null, true);
			}

			// Reject other origins
			callback(new Error('Not allowed by CORS'));
		},
		credentials: true,
	}));

	app.use(express.json());
	app.use(express.urlencoded({ extended: true }));

	// ROUTE
	/**
	 * Health check endpoint
	 * Useful for monitoring if the server is running
	 */
	app.get('/health', (req, res) => {
		res.json({
			success: true,
			message: 'Server is running',
			timestamp: new Date().toISOString(),
		});
	});

	/**
	 * API Information endpoint
	 * Provides information about available endpoints
	 */
	app.get('/api', (req, res) => {
		res.json({
			success: true,
			message: 'ERC20 Token API',
			version: '1.0.0',
			endpoints: {
				tokenDetails: 'GET /api/token/details',
				userBalance: 'GET /api/token/balance/:address',
				recentTransfers: 'GET /api/token/transfers?limit=10',
			},
		});
	});

	/**
	 * Mount token routes
	 * All routes defined in tokenRoutes will be prefixed with /api/token
	 */
	app.use('/api/token', tokenRoutes);

	// ========================================
	// ERROR HANDLING
	// ========================================

	/**
	 * 404 handler - must come after all routes
	 * Catches requests to undefined routes
	 */
	app.use(notFoundHandler);

	/**
	 * Global error handler - must be last
	 * Catches any errors thrown in the application
	 */
	app.use(errorHandler);

	return app;
}

/**
 * Start the server
 */
async function startServer() {
	try {
		// Validate environment configuration before starting
		validateConfig();
		console.log('✓ Configuration validated');

		// Create Express app
		const app = createApp();

		// Start listening on the configured port
		const PORT = config.port;
		app.listen(PORT, () => {
			console.log('========================================');
			console.log(`🚀 Server running on http://localhost:${PORT}`);
			console.log('========================================');
			console.log('Available endpoints:');
			console.log(`  GET  http://localhost:${PORT}/health`);
			console.log(`  GET  http://localhost:${PORT}/api`);
			console.log(`  GET  http://localhost:${PORT}/api/token/details`);
			console.log(`  GET  http://localhost:${PORT}/api/token/balance/:address`);
			console.log(`  GET  http://localhost:${PORT}/api/token/transfers`);
			console.log('========================================');
		});
	} catch (error) {
		console.error('Failed to start server:', error);
		process.exit(1);
	}
}

// Start the server if this file is run directly
if (require.main === module) {
	startServer();
}

export { createApp, startServer };
