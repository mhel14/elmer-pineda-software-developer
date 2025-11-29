import { ethers } from 'ethers';
import { CONFIG } from '../config';
import { EthereumAccountData } from '../types';
import { CacheServiceType } from './cache.service';
import { DatabaseServiceType } from './database.service';

/**
 * Creates the Ethereum service.
 * Dependencies (cache and db) are injected as arguments.
 */
export const createEthereumService = (cache: CacheServiceType, db: DatabaseServiceType) => {
	// Create a provider to connect to Ethereum network via Infura
	const provider = new ethers.JsonRpcProvider(CONFIG.INFURA_URL);

	/**
	 * Gets the current gas price from Ethereum network or cache
	 */
	const getGasPrice = async (): Promise<string> => {
		const cacheKey = 'eth:gasPrice';

		// Try to get from cache first
		const cached = await cache.get(cacheKey);
		if (cached) {
			return cached;
		}

		// If not in cache, fetch from Ethereum network
		console.log('🔍 Fetching gas price from Ethereum network...');
		const feeData = await provider.getFeeData();
		const gasPrice = feeData.gasPrice?.toString() || '0';

		// Cache the result for future requests
		await cache.set(cacheKey, gasPrice, CONFIG.CACHE_TTL_GAS_PRICE);

		return gasPrice;
	};

	/**
	 * Gets the current block number from Ethereum network or cache
	 */
	const getBlockNumber = async (): Promise<number> => {
		const cacheKey = 'eth:blockNumber';

		// Try to get from cache first
		const cached = await cache.get(cacheKey);
		if (cached) {
			return parseInt(cached);
		}

		// If not in cache, fetch from Ethereum network
		console.log('🔍 Fetching block number from Ethereum network...');
		const blockNumber = await provider.getBlockNumber();

		// Cache the result
		await cache.set(cacheKey, blockNumber, CONFIG.CACHE_TTL_BLOCK_NUMBER);

		return blockNumber;
	};

	/**
	 * Gets the balance of an Ethereum address
	 */
	const getBalance = async (address: string): Promise<string> => {
		console.log(`🔍 Fetching balance for ${address}...`);

		// Validate that the address is properly formatted
		if (!ethers.isAddress(address)) {
			throw new Error('Invalid Ethereum address format');
		}

		// Fetch balance from the blockchain
		const balance = await provider.getBalance(address);

		return balance.toString();
	};

	/**
	 * Gets complete account data for an Ethereum address
	 */
	const getAccountData = async (address: string): Promise<EthereumAccountData> => {
		// Fetch all data in parallel for better performance
		const [gasPriceWei, blockNumber, balanceWei] = await Promise.all([
			getGasPrice(),
			getBlockNumber(),
			getBalance(address),
		]);

		// Convert Wei to more readable units
		const balance = ethers.formatEther(balanceWei);
		const gasPrice = ethers.formatUnits(gasPriceWei, 'gwei');

		// Save balance to database for historical tracking
		await db.saveBalance(address, balance, blockNumber);
		console.log('================================');

		// Return formatted data
		return {
			address,
			balance,
			balanceWei,
			gasPrice,
			gasPriceWei,
			blockNumber,
			timestamp: new Date().toISOString(),
		};
	};

	return {
		getGasPrice,
		getBlockNumber,
		getBalance,
		getAccountData
	};
};

export type EthereumServiceType = ReturnType<typeof createEthereumService>;
