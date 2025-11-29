/**
 * Converts Wei (smallest ETH unit) to ETH
 * 1 ETH = 10^18 Wei
 * 
 * @param wei - Amount in Wei as string
 * @returns Formatted ETH amount with 4 decimal places
 */
export const weiToEth = (wei: string): string => {
	try {
		// Parse Wei string to number, divide by 10^18, format to 4 decimals
		const eth = parseFloat(wei) / 1e18;
		return eth.toFixed(4);
	} catch (e) {
		return '0.0000';
	}
};

/**
 * Converts Unix timestamp to readable date
 * 
 * @param timestamp - Unix timestamp string
 * @returns Formatted date string (e.g., "Jan 15, 2024 3:45 PM")
 */
export const formatDate = (timestamp: string): string => {
	const date = new Date(parseInt(timestamp) * 1000); // Convert to milliseconds
	return date.toLocaleString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
};

/**
 * Shortens Ethereum addresses for display
 * Example: 0x1234...5678
 * 
 * @param address - Full Ethereum address
 * @returns Shortened address string
 */
export const shortenAddress = (address: string): string => {
	if (!address) return '';
	return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Get human-readable network name from chain ID
 */
export const getNetworkName = (chainId: number | null): string => {
	if (!chainId) return 'Unknown';
	const networks: { [key: number]: string } = {
		1: 'Ethereum Mainnet',
		11155111: 'Sepolia Testnet',
		5: 'Goerli Testnet',
		137: 'Polygon Mainnet',
	};
	return networks[chainId] || `Chain ID: ${chainId}`;
};
