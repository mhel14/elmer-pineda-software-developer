import { createClient, type RedisClientType} from 'redis'

let redisClient: RedisClientType | null = null;

// Initialize Redis connection
export const initRedis = async (): Promise<RedisClientType> => {
  if(redisClient) return redisClient

  redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
      reconnectStrategy: (retries) => {
        if(retries > 10) {
          throw new Error('Redis reconnect limit exceeded')
        }

        return retries * 100
      }
    }
  });

  redisClient.on('error', (err) => {
    console.error('Redis client error: ', err);
  });

  redisClient.on('connect', () => {
    console.log('Redis client connected!')
  })

  await redisClient.connect();
  return redisClient
};

// Get Redis client instance
export const getRedisClient = (): RedisClientType => {
  if(!redisClient) {
    throw new Error('Redis not initialized. Call initRedis() first.');
  }
  return redisClient
}

// Set value with optional expiration in seconds
export const setCache = async (
  key: string,
  value: string,
  expInSeconds?: number
):Promise<void> => {
  const client = getRedisClient();
  if(expInSeconds) {
    await client.setEx(key, expInSeconds, value)
  } else {
    await client.set(key, value)
  }
}

// Get cached value
export const getCache = async (key: string): Promise<string | null> => {
  const client = getRedisClient();
  return await client.get(key);
}

// Close Redis connection
export const closeRedis = async (): Promise<void> => {
  if(redisClient) {
    await redisClient.quit()
    redisClient = null
    console.log('Redis connection closed')
  }
}