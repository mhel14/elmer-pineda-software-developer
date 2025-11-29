/**
 * Interface structure for API response
 */
export interface EthereumAccountData {
	address: string;           // The Ethereum address queried
	balance: string;           // Account balance in ETH (not Wei)
	balanceWei: string;        // Raw balance in Wei (smallest unit)
	gasPrice: string;          // Current gas price in Gwei
	gasPriceWei: string;       // Raw gas price in Wei
	blockNumber: number;       // Current Ethereum block number
	timestamp: string;         // When this data was fetched
}

/**
 * Interface for database query results
 */
export interface BalanceRecord {
	id: number;
	address: string;
	balance: string;
	block_number: number;
	created_at: Date;
}
