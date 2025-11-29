/**
 * Interface for Ethereum transaction data
 */
export interface Transaction {
	hash: string;
	from: string;
	to: string;
	value: string; // Amount in Wei (smallest ETH unit)
	timeStamp: string;
	blockNumber: string;// Block number where tx was included
	gasUsed: string; // Gas consumed by transaction
	gasPrice: string; // Price per gas unit in Wei
	isError: string; // "0" = success, "1" = failed
}

// Wallet state interface - Tracks the current connection and user data
export interface WalletState {
	address: string | null;
	balance: string | null;
	chainId: number | null;
	isConnecting: boolean;
}

/**
 * Extended Window interface to include Ethereum provider
 * MetaMask and other wallets inject 'ethereum' into the window object
 */
declare global {
	interface Window {
		ethereum?: {
			request: (args: { method: string; params?: any[] }) => Promise<any>;
			on: (event: string, callback: (...args: any[]) => void) => void;
			removeListener: (event: string, callback: (...args: any[]) => void) => void;
			isMetaMask?: boolean;
		};
	}
}
