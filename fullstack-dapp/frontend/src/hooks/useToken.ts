import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import { TOKEN_ABI, TOKEN_ADDRESS } from '../abis/TokenABI';


export const useToken = (walletAddress: string | null, chainId: number | null) => {
	const [balance, setBalance] = useState<string | null>(null);
	const [symbol, setSymbol] = useState<string | null>(null);
	const [name, setName] = useState<string | null>(null);
	const [totalSupply, setTotalSupply] = useState<string | null>(null);
	const [isOwner, setIsOwner] = useState<boolean>(false);

	// track transaction status
	const [isMinting, setIsMinting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [lastTx, setLastTx] = useState<{ hash: string; amount: string; type: 'sent' | 'received' | 'minted'; from: string } | null>(null);

	/**
	 * HELPER: getProvider
	 * 
	 * In ethers.js, a 'Provider' is a read-only connection to the blockchain.
	 * Use the 'BrowserProvider' to wrap the window.ethereum object injected by MetaMask.
	 */
	const getProvider = useCallback(() => {
		if (!window.ethereum) return null;
		return new ethers.BrowserProvider(window.ethereum);
	}, []);

	/**
	 * HELPER: getContract
	 * 
	 * A 'Contract' object in ethers.js is a JavaScript representation of smart contract.
	 * It allows to call functions on the contract as if they were normal JS functions.
	 * 
	 * @param withSigner - If true, create a connection that can WRITE to the blockchain (costs gas).
	 *                     If false, create a READ-ONLY connection (free).
	 */
	const getContract = useCallback(async (withSigner = false) => {
		const provider = getProvider();
		if (!provider) return null;

		if (withSigner) {
			// A 'Signer' is an abstraction of an Ethereum Account.
			// It can sign messages and transactions and send signed transactions to the network.
			const signer = await provider.getSigner();
			return new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
		}

		// Read-only contract instance
		return new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);
	}, [getProvider]);

	/**
	 * ACTION: fetchTokenInfo
	 * 
	 * Reads the token symbol and user's balance from the blockchain.
	 */
	const fetchTokenInfo = useCallback(async () => {
		if (!walletAddress || !chainId) return;

		try {
			const contract = await getContract();
			if (!contract) return;

			// Calls multiple promises in parallel for better performance
			const [balanceRaw, symbolRaw, decimals, ownerAddress, nameRaw, totalSupplyRaw] = await Promise.all([
				contract.balanceOf(walletAddress), // Returns a BigInt
				contract.symbol(),                 // Returns a string
				contract.decimals(),               // Returns a number
				contract.owner().catch(() => null), // Returns address or null
				contract.name().catch(() => null),  // Returns string
				contract.totalSupply().catch(() => null) // Returns BigInt
			]);

			// Format the raw balance (wei) into a human-readable string (ether)
			setBalance(ethers.formatUnits(balanceRaw, decimals));
			setSymbol(symbolRaw);
			setName(nameRaw);
			if (totalSupplyRaw) {
				setTotalSupply(ethers.formatUnits(totalSupplyRaw, decimals));
			}

			// Check if connected wallet is the owner
			if (ownerAddress && typeof ownerAddress === 'string') {
				setIsOwner(ownerAddress.toLowerCase() === walletAddress.toLowerCase());
			}
		} catch (err: any) {
			console.error('Error fetching token info:', err);
		}
	}, [walletAddress, chainId, getContract]);

	/**
	 * ACTION: mintToken
	 * 
	 * Sends a transaction to the blockchain to mint new tokens.
	 * This requires the user to sign and pay for the transaction.
	 */
	const mintToken = useCallback(async (amount: string) => {
		if (!walletAddress) {
			setError('Wallet not connected');
			return false;
		}

		setIsMinting(true);
		setError(null);

		try {
			// Need a signer because minting changes the blockchain state
			const contract = await getContract(true);
			if (!contract) throw new Error('Failed to get contract');

			//Get decimals to ensure we format the amount correctly
			const decimals = await contract.decimals();

			// Convert user input (e.g., "10") to BigInt (e.g., 10000000000000000000n)
			const amountWei = ethers.parseUnits(amount, decimals);

			// Send the transaction
			// This will open MetaMask and ask user to confirm
			const tx = await contract.mint(walletAddress, amountWei);

			// Wait for the transaction to be mined (confirmed)
			await tx.wait();

			// Refresh the balance to show the new amount
			await fetchTokenInfo();
			return true;
		} catch (err: any) {
			console.error('Minting error:', err);

			// Handle specific error cases
			if (err.code === 'INSUFFICIENT_FUNDS' || err.message?.includes('insufficient funds')) {
				setError('Insufficient ETH to pay for gas fees. Please top up your wallet.');
			} else if (err.code === 'CALL_EXCEPTION' || err.code === 'UNPREDICTABLE_GAS_LIMIT') {
				setError('Minting failed. You likely do not have permission to mint (Only Owner).');
			} else if (err.code === 'ACTION_REJECTED') {
				setError('Transaction rejected by user.');
			} else {
				// Fallback: Try to extract a clean message, or use a generic one
				const errorMessage = err.reason || err.shortMessage || err.message || 'Failed to mint token';
				// Truncate very long error messages to keep UI clean
				setError(errorMessage.length > 100 ? 'Transaction failed. Check console for details.' : errorMessage);
			}
			return false;
		} finally {
			setIsMinting(false);
		}
	}, [walletAddress, getContract, fetchTokenInfo]);

	// Automatically fetch token info when the wallet connects
	useEffect(() => {
		if (walletAddress && chainId) {
			fetchTokenInfo();
		} else {
			setBalance(null);
			setSymbol(null);
			setName(null);
			setTotalSupply(null);
		}
	}, [walletAddress, chainId, fetchTokenInfo]);

	// Auto-clear error after 10 seconds
	useEffect(() => {
		if (error) {
			const timer = setTimeout(() => {
				setError(null);
			}, 7000);
			return () => clearTimeout(timer);
		}
	}, [error]);

	// Listen for Transfer events using provider.on("block")
	useEffect(() => {
		if (!walletAddress || !chainId) return;

		let provider: ethers.BrowserProvider | null = null;
		let contract: ethers.Contract | null = null;
		let isSubscribed = true;

		const setupListener = async () => {
			try {
				provider = new ethers.BrowserProvider(window.ethereum!);
				contract = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);

				// Listen for new blocks
				const handleBlock = async (blockNumber: number) => {
					if (!isSubscribed || !contract) return;

					try {
						// Query for Transfer events in the latest block
						const filter = contract.filters.Transfer();
						const events = await contract.queryFilter(filter, blockNumber, blockNumber);

						// Process events that involve user's wallet
						for (const evt of events) {
							// Cast to EventLog to access args
							const event = evt as ethers.EventLog;
							if (!event.args) continue;

							const from = event.args[0];
							const to = event.args[1];
							const amount = event.args[2];

							// Check if this event involves user's wallet
							const isIncoming = to?.toLowerCase() === walletAddress.toLowerCase();
							const isOutgoing = from?.toLowerCase() === walletAddress.toLowerCase();

							if (!isIncoming && !isOutgoing) continue;

							console.log('Transfer event found:', { from, to, amount, event });

							// Refresh balance
							await fetchTokenInfo();

							if (!amount) continue;

							try {
								const decimals = await contract.decimals();
								const formattedAmount = ethers.formatUnits(amount, decimals);

								const isMint = from === ethers.ZeroAddress;

								const txData: { hash: string; amount: string; type: 'sent' | 'received' | 'minted'; from: string } = {
									hash: event.transactionHash,
									amount: formattedAmount,
									type: isMint ? 'minted' : (isIncoming ? 'received' : 'sent'),
									from
								};

								setLastTx(txData);
							} catch (err) {
								console.error('Error formatting event:', err);
							}
						}
					} catch (err) {
						console.error('Error querying events:', err);
					}
				};

				// Start listening for new blocks
				provider.on('block', handleBlock);
				console.log('Event listener started');
			} catch (err) {
				console.error('Error setting up listener:', err);
			}
		};

		setupListener();

		// Cleanup
		return () => {
			isSubscribed = false;
			if (provider) {
				provider.removeAllListeners('block');
			}
		};
	}, [walletAddress, chainId, fetchTokenInfo]);

	return {
		balance,
		symbol,
		name,
		totalSupply,
		isOwner,
		isMinting,
		error,
		lastTx,
		mintToken,
		refreshBalance: fetchTokenInfo,
		clearError: () => setError(null)
	};
};
