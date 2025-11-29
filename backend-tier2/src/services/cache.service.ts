import { createClient } from 'redis';
import { CONFIG } from '../config';

/**
 * Cache service, returns an object containing all cache-related functions.
 */
export const createCacheService = () => {
	// Create Redis client
	const client = createClient({
		url: CONFIG.REDIS_URL,
	});

	let isConnected = false;

	// Handle connection events
	client.on('error', (err) => {
		console.error('❌ Redis Client Error:', err);
		isConnected = false;
	});

	client.on('connect', () => {
		console.log('✅ Redis connected successfully');
		isConnected = true;
	});

	//Connects to Redis server
	const connect = async (): Promise<void> => {
		try {
			await client.connect();
		} catch (error) {
			console.error('❌ Failed to connect to Redis:', error);
			isConnected = false;
		}
	};

	//Stores a value in the cache with an expiration time
	const set = async (key: string, value: any, ttl: number): Promise<void> => {
		if (!isConnected) return;

		try {
			// Convert value to JSON string for storage
			const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

			// EX option sets expiration time in seconds
			await client.set(key, stringValue, { EX: ttl });
			console.log(`📦 Cached: ${key} (expires in ${ttl}s)`);
		} catch (error) {
			console.error('❌ Error setting cache:', error);
		}
	};

	//Retrieves a value from the cache
	const get = async (key: string): Promise<any> => {
		if (!isConnected) return null;

		try {
			const value = await client.get(key);

			if (value) {
				console.log(`✨ Cache hit: ${key}`);
				// Try to parse as JSON, return as-is if parsing fails
				try {
					return JSON.parse(value);
				} catch {
					return value;
				}
			}

			console.log(`❌ Cache miss: ${key}`);
			return null;
		} catch (error) {
			console.error('❌ Error getting from cache:', error);
			return null;
		}
	};

	//Removes a value from the cache
	const remove = async (key: string): Promise<void> => {
		if (!isConnected) return;

		try {
			await client.del(key);
			console.log(`🗑️  Deleted from cache: ${key}`);
		} catch (error) {
			console.error('❌ Error deleting from cache:', error);
		}
	};

	//Closes the Redis connection
	const close = async (): Promise<void> => {
		await client.quit();
	};

	//Connects to Redis server
	connect();

	return {
		set,
		get,
		remove,
		close
	};
};

export type CacheServiceType = ReturnType<typeof createCacheService>;
