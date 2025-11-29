/**
 * CONFIGURATION MODULE
 * 
 * This module loads and validates environment variables.
 * It ensures all required configuration is present before the app starts.
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

/**
 * Configuration object containing all app settings
 */
export const config = {
	// Server port - defaults to 8080 if not specified
	port: process.env.PORT || 8080,

	// Infura Project ID - required for connecting to Ethereum network
	infuraProjectId: process.env.INFURA_PROJECT_ID,

	// ERC20 Token contract address on Sepolia testnet
	tokenContractAddress: process.env.TOKEN_CONTRACT_ADDRESS,

	// Infura RPC URL for Sepolia testnet
	// This is the endpoint we'll use to communicate with the Ethereum blockchain
	infuraUrl: `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
};

/**
 * Validates that all required environment variables are present
 * Throws an error if any required config is missing
 */
export function validateConfig() {
	const required = ['infuraProjectId', 'tokenContractAddress'];

	for (const key of required) {
		if (!config[key as keyof typeof config]) {
			throw new Error(`Missing required environment variable: ${key}`);
		}
	}
}
