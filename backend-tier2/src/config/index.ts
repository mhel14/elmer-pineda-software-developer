import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuration object to centralize app settings
 */
export const CONFIG = {
	PORT: process.env.PORT || 3000,
	REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
	DATABASE_URL: process.env.DATABASE_URL || 'postgresql://localhost:5432/ethereum_sepolia_db_tier2',

	// Ethereum node URL (Infura as provider)
	// Infura is like a gateway to the Ethereum network
	INFURA_URL: `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,

	// Cache expiration times (in seconds)
	// Gas price and block number changes frequently, just cache them briefly
	CACHE_TTL_GAS_PRICE: 30,      // 30 seconds
	CACHE_TTL_BLOCK_NUMBER: 30,   // 30 seconds
};
