/**
 * TOKEN SERVICE
 * 
 * This service handles all interactions with the ERC20 token contract on Sepolia.
 * It uses ethers.js to communicate with the blockchain via Infura.
 */

import { ethers } from 'ethers';
import { config } from '../config';

/**
 * Standard ERC20 ABI (Application Binary Interface)
 * This defines the functions we can call on the token contract
 */
const ERC20_ABI = [
  // Read-only functions (don't require gas)
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',

  // Owner function (if your contract has it)
  'function owner() view returns (address)',

  // Events
  'event Transfer(address indexed from, address indexed to, uint256 amount)',
];

export interface TokenDetails {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  totalSupplyFormatted: string;
  contractAddress: string;
  owner?: string;
}

export interface UserBalance {
  address: string;
  balance: string;
  balanceFormatted: string;
  symbol: string;
}

/**
 * TokenService class
 * Handles all blockchain interactions for the ERC20 token
 */
export class TokenService {
  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;

  constructor() {
    // Create a provider - this is the connection to the Ethereum network
    // Using Infura's Sepolia testnet endpoint
    this.provider = new ethers.JsonRpcProvider(config.infuraUrl);

    // Create a contract instance - this allows us to call functions on the smart contract
    this.contract = new ethers.Contract(
      config.tokenContractAddress!,
      ERC20_ABI,
      this.provider
    );
  }

  /**
   * Fetches comprehensive token details from the blockchain
   * 
   * @param contractAddress - Optional token contract address. If not provided, uses default from config
   * @returns Promise<TokenDetails> - Object containing all token information
   */
  async getTokenDetails(contractAddress?: string): Promise<TokenDetails> {
    try {
      // Use provided address or fall back to config
      const address = contractAddress || config.tokenContractAddress!;

      // Validate address
      if (!ethers.isAddress(address)) {
        throw new Error('Invalid token contract address');
      }

      // Verify that the address is actually a contract
      const code = await this.provider.getCode(address);
      if (code === '0x') {
        throw new Error('Address is not a contract (no bytecode found). Please check if the address is correct and deployed on Sepolia.');
      }

      // Create contract instance for this specific address
      const contract = new ethers.Contract(address, ERC20_ABI, this.provider);

      // Promise.all waits for all promises to resolve
      const [name, symbol, decimals, totalSupply, owner] = await Promise.all([
        contract.name(),           // Get token name (e.g., "My Token")
        contract.symbol(),         // Get token symbol (e.g., "MTK")
        contract.decimals(),       // Get decimals (usually 18)
        contract.totalSupply(),    // Get total supply in wei
        contract.owner().catch(() => null), // Get owner (may not exist)
      ]);

      // Format the total supply from wei to human-readable format
      // e.g., 1000000000000000000 wei -> "1.0"
      const totalSupplyFormatted = ethers.formatUnits(totalSupply, decimals);

      return {
        name,
        symbol,
        decimals: Number(decimals), // Convert BigInt to number
        totalSupply: totalSupply.toString(), // Raw value in wei
        totalSupplyFormatted,                // Human-readable value
        contractAddress: address,
        owner: owner || undefined,
      };
    } catch (error) {
      console.error('Error fetching token details:', error);
      console.error('Contract address attempted:', contractAddress || config.tokenContractAddress);
      console.error('Infura URL:', config.infuraUrl);
      throw new Error(`Failed to fetch token details from blockchain: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Fetches the token balance for a specific address
   * 
   * @param address - Ethereum address to check balance for
   * @returns Promise<UserBalance> - Object containing balance information
   */
  async getUserBalance(address: string): Promise<UserBalance> {
    try {
      // Validate the address format
      if (!ethers.isAddress(address)) {
        throw new Error('Invalid Ethereum address');
      }

      // Fetch balance and token info in parallel
      const [balance, symbol, decimals] = await Promise.all([
        this.contract.balanceOf(address),  // Get balance in wei
        this.contract.symbol(),            // Get token symbol
        this.contract.decimals(),          // Get decimals for formatting
      ]);

      // Format balance from wei to human-readable
      const balanceFormatted = ethers.formatUnits(balance, decimals);

      return {
        address,
        balance: balance.toString(),       // Raw balance in wei
        balanceFormatted,                  // Human-readable balance
        symbol,
      };
    } catch (error) {
      console.error('Error fetching user balance:', error);
      throw new Error('Failed to fetch user balance from blockchain');
    }
  }

  /**
   * Fetches recent Transfer events for the token
   * Useful for getting transaction history
   * 
   * @param limit - Maximum number of events to return (default: 10)
   * @returns Promise<any[]> - Array of transfer events
   */
  async getRecentTransfers(limit: number = 10): Promise<any[]> {
    try {
      // Get the current block number
      const currentBlock = await this.provider.getBlockNumber();

      // Query for Transfer events from the last 10,000 blocks
      const fromBlock = Math.max(0, currentBlock - 10000);

      // Create a filter for Transfer events
      const filter = this.contract.filters.Transfer();

      // Query the blockchain for events
      const events = await this.contract.queryFilter(filter, fromBlock, currentBlock);

      // Take only the most recent events (limited by 'limit' parameter)
      const recentEvents = events.slice(-limit);

      // Format the events into a more readable structure
      const formattedEvents = await Promise.all(
        recentEvents.map(async (event) => {
          const eventLog = event as ethers.EventLog;
          const decimals = await this.contract.decimals();

          return {
            from: eventLog.args[0],
            to: eventLog.args[1],
            amount: ethers.formatUnits(eventLog.args[2], decimals),
            transactionHash: eventLog.transactionHash,
            blockNumber: eventLog.blockNumber,
          };
        })
      );

      return formattedEvents;
    } catch (error) {
      console.error('Error fetching recent transfers:', error);
      throw new Error('Failed to fetch recent transfers from blockchain');
    }
  }
}
