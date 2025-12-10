import { ethers, JsonRpcProvider } from "ethers";
import { TOKEN_ABI, TOKEN_ADDRESS } from "../constants.js";
import type { TokenInfo } from "../types.ts";

interface IProviderConfig {
  rpcUrl: string;
  chainId?: number;
  network?: string;
}

let providerInstance: JsonRpcProvider | null = null;

/**
 * Initialize the ethers provider
 * Call this once during app startup
 */
export const initProvider = (config: IProviderConfig): JsonRpcProvider => {
  if (providerInstance) return providerInstance;

  const { rpcUrl, network } = config;

  providerInstance = new JsonRpcProvider(rpcUrl, network);
  console.log(`Ethers provider initialized for ${network || 'network'}`);
  return providerInstance;
}

/**
 * Get the initialized ethers provider
 * @throws Error if provider is not initialized
 * @returns The initialized ethers provider
 */
export const getProvider = (): JsonRpcProvider => {
  if (!providerInstance) throw new Error("Provider not initialized. Call initProvider() first.");

  return providerInstance;
}

/**
 * Get a signer from private key (for transactions)
 */
export const getSigner = (privateKey: string): ethers.Wallet => {
  const provider = getProvider();
  return new ethers.Wallet(privateKey, provider)
}

// Get current block number
export const getBlockNumber = async (useCache: boolean = true): Promise<number> => {
  const CACHE_KEY = 'block_number';
  const CACHE_TTL = 12;

  if (useCache) {
    try {
      const { getCache, setCache } = await import('./RedisService.js')
      const cachedKey = await getCache(CACHE_KEY)

      if (cachedKey) {
        return parseInt(cachedKey)
      }
      const provider = getProvider();
      const blockNumber = await provider.getBlockNumber()

      await setCache(CACHE_KEY, blockNumber.toString(), CACHE_TTL);
      return blockNumber

    } catch (error) {
      console.warn('Redis cache error. ', error)
    }
  }

  const provider = getProvider();
  return await provider.getBlockNumber()
}

export const getGasPrice = async (useCache: boolean = true): Promise<string> => {
  const CACHE_KEY = 'gas_price';
  const CACHE_TTL = 15;

  if (useCache) {
    try {
      const { getCache, setCache } = await import('./RedisService.js');
      const cachedKey = await getCache(CACHE_KEY);

      if (cachedKey) {
        return cachedKey
      }
      const provider = getProvider();
      const fee = await provider.getFeeData();

      if (!fee.gasPrice) {
        throw new Error('Gas price not available')
      }

      const ethGasPrice = ethers.formatEther(fee.gasPrice)

      await setCache(CACHE_KEY, ethGasPrice, CACHE_TTL)

      return ethGasPrice

    } catch (error) {
      console.warn('Redis cache error: ', error)
    }
  }

  const provider = getProvider();
  const fee = await provider.getFeeData();

  if (!fee.gasPrice) {
    throw new Error('Gas price not available')
  }

  return ethers.formatEther(fee.gasPrice)
}

export const getBalance = async (
  address: string,
  trackHistory: boolean = false
): Promise<string> => {
  const provider = getProvider()
  const balance = await provider.getBalance(address)
  const ethBalance = ethers.formatEther(balance)

  // Store balance in db if enabled
  if (trackHistory) {
    try {
      const { insertBalanceHistory } = await import('./databaseService.js');
      await insertBalanceHistory(address, ethBalance);
    } catch (error) {
      console.warn('Failed to store balance history: ', error)
    }
  }

  return ethBalance
}

// Get contract instance
export const getContract = async (
  address: string,
  abi: ethers.InterfaceAbi,
  signerOrProvider?: ethers.Wallet | JsonRpcProvider
): Promise<ethers.Contract> => {
  const providerOrSigner = signerOrProvider || getProvider();
  return new ethers.Contract(address, abi, providerOrSigner)
}

// Fetching ERC-20 token info
export const getTokenInfo = async (address: string): Promise<TokenInfo> => {
  const contract = await getContract(TOKEN_ADDRESS, TOKEN_ABI)

  try {
    // Calls multiple promises in parallel for better performance
    const [
      balanceRaw,
      symbol,
      decimals,
      ownerAddress,
      name,
      totalSupplyRaw
    ] = await Promise.all([
      contract.balanceOf?.(address), // Returns a BigInt or undefined
      contract.symbol?.(),           // Returns a string or undefined
      contract.decimals?.(),         // Returns a number or undefined
      contract.owner?.().catch(() => null),      // Returns address or null
      contract.name?.().catch(() => null),       // Returns string or null
      contract.totalSupply?.().catch(() => null) // Returns BigInt or null
    ]);

    const balance = ethers.formatUnits(balanceRaw, decimals)
    const totalSupply = ethers.formatUnits(totalSupplyRaw, decimals)

    return { balance, symbol, name, totalSupply: totalSupply, ownerAddress }
  } catch (error: any) {
    throw new Error(error.shortMessage)
  }
}
