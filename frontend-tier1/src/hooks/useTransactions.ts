import { useState, useCallback } from 'react';
import type { Transaction } from '../types';

export const useTransactions = () => {
	const [transactions, setTransactions] = useState<Transaction[]>([]);
	const [isLoadingTx, setIsLoadingTx] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchTransactions = useCallback(async (address: string, chainId: number | null): Promise<Transaction[]> => {
		setIsLoadingTx(true);
		setError(null);

		try {
			const apiUrl = import.meta.env.VITE_ETHERSCAN_API_URL;
			const apiKey = import.meta.env.VITE_ETHERSCAN_API_KEY;
			// API request URL params:
			// module=account → Account-related queries
			// action=txlist → Get transaction list
			// sort=desc → Most recent first
			// page=1&offset=10 → First page, 10 results
			const url = `${apiUrl}?chainId=${chainId}&apiKey=${apiKey}&module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=10&sort=desc`;

			// Fetch transaction data
			const response = await fetch(url);

			// Check if request was successful
			if (!response.ok) {
				throw new Error(`API request failed: ${response.status}`);
			}

			const data = await response.json();

			// Etherscan API returns status "1" for success, "0" for error
			if (data.status === '1' && Array.isArray(data.result)) {
				setTransactions(data.result);
				return data.result;
			} else {
				// Handle cases like new addresses with no transactions
				setTransactions([]);
				if (data.message !== 'No transactions found') {
					// Only set error if it's not just "No transactions found" which is a valid state
					throw new Error('No transactions found or API error');
				}
				return [];
			}

		} catch (err: any) {
			console.error('Transaction fetch error:', err);
			if (err.message?.includes('404')) {
				setError('Transaction service cannot be found (404).');
			} else {
				setError('Failed to fetch transactions. This may be due to API rate limits.');
			}
			setTransactions([]);
			return [];
		} finally {
			setIsLoadingTx(false);
		}
	}, []);

	const clearError = useCallback(() => setError(null), []);

	return {
		transactions,
		isLoadingTx,
		error,
		fetchTransactions,
		setTransactions,
		clearError
	};
};
