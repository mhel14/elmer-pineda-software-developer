import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { weiToEth } from './utils/formatters';
import { useWallet } from './hooks/useWallet';
import { useTransactions } from './hooks/useTransactions';
import { Header } from './components/Header';
import { ConnectWallet } from './components/ConnectWallet';
import { WalletInfo } from './components/WalletInfo';
import { TransactionList } from './components/TransactionList';
import { StatusMessage } from './components/StatusMessage';
import { TransferEth } from './components/TransferEth';
import './index.css';

const EthereumWalletInterface: React.FC = () => {
	// STATE MANAGEMENT
	const {
		wallet,
		error: walletError,
		isRefreshing: isRefreshingWallet,
		connectWallet,
		disconnectWallet,
		refreshBalance,
		clearError: clearWalletError
	} = useWallet();

	const {
		transactions,
		isLoadingTx,
		error: txError,
		fetchTransactions,
		setTransactions,
		clearError: clearTxError
	} = useTransactions();

	const [success, setSuccess] = useState<string | null>(null);


	// HANDLERS
	const showSuccess = (message: string) => {
		setSuccess(message);
	};

	const handleConnect = async () => {
		let result = await connectWallet()

		if (result) {
			showSuccess('Wallet connected successfully!');
		}
	};

	const handleDisconnect = () => {
		disconnectWallet();
		setTransactions([]);
		showSuccess('Wallet disconnected');
	};

	const handleRefresh = async () => {
		if (!wallet.address || !wallet.chainId) return;

		await Promise.all([
			refreshBalance(),
			fetchTransactions(wallet.address, wallet.chainId)
		]);

		showSuccess('Data refreshed successfully');
	};

	const clearAllErrors = () => {
		clearWalletError();
		clearTxError();
	};


	// Track the latest transaction hash to detect updates
	const latestTxHash = React.useRef<string | null>(null);

	// SIDE EFFECTS
	// Update latestTxHash when transactions change
	useEffect(() => {
		if (transactions.length > 0) {
			latestTxHash.current = transactions[0].hash;
		}
	}, [transactions]);

	// Automatically fetch transactions when wallet connects or changes
	useEffect(() => {
		if (wallet.address && wallet.chainId) {
			fetchTransactions(wallet.address, wallet.chainId);
		} else {
			setTransactions([]);
		}
	}, [wallet.address, wallet.chainId, fetchTransactions, setTransactions]);

	// Listen for blockchain events to update data in real-time
	useEffect(() => {
		if (!wallet.address || !window.ethereum) return;

		const provider = new ethers.BrowserProvider(window.ethereum);

		// Listen for new blocks to update balance and transactions
		const handleBlock = async () => {
			try {
				// Check if balance has changed to avoid unnecessary API calls
				const currentBalanceWei = await provider.getBalance(wallet.address!);
				const currentBalanceEth = weiToEth(currentBalanceWei.toString());

				// Only refresh if balance has changed
				if (currentBalanceEth !== wallet.balance) {
					// 1. Refresh balance immediately
					refreshBalance();

					// 2. Smart retry loop for transactions (Etherscan indexing delay)
					let attempts = 0;
					const maxAttempts = 3;

					const checkTransactions = async () => {
						if (!wallet.address || !wallet.chainId) return;

						const newTransactions = await fetchTransactions(wallet.address, wallet.chainId);

						// If we have new transactions and the top one is different, we're good
						if (newTransactions.length > 0 && newTransactions[0].hash !== latestTxHash.current) {
							showSuccess('New transaction detected!');
							return; // Found new tx, stop retrying
						}

						// If not found yet and still have attempts, retry
						attempts++;
						if (attempts < maxAttempts) {
							setTimeout(checkTransactions, 10000); // Retry every 3 seconds
						}
					};

					// Start the check loop
					checkTransactions();
				}
			} catch (error) {
				console.error('Error checking balance update:', error);
			}
		};

		provider.on('block', handleBlock);

		return () => {
			provider.off('block', handleBlock);
		};
	}, [wallet.address, wallet.balance, wallet.chainId, refreshBalance, fetchTransactions]);

	// RENDER UI
	const error = walletError || txError;

	return (
		<div className="flex w-screen min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
			<div className="max-w-4xl mx-auto">
				{/* Header Section */}
				<Header chainId={wallet.chainId} />

				<div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
					{/* Connection status and actions */}
					{!wallet.address ? (
						<ConnectWallet
							isConnecting={wallet.isConnecting}
							onConnect={handleConnect}
						/>
					) : (
						<>
							<WalletInfo
								wallet={wallet}
								isRefreshing={isRefreshingWallet || isLoadingTx}
								onRefresh={handleRefresh}
								onDisconnect={handleDisconnect}
							/>

						</>
					)}
				</div>
				<TransferEth walletAddress={wallet.address} chainId={wallet.chainId} />
				{/* Status Messages */}
				<StatusMessage
					error={error}
					success={success}
					onClearError={clearAllErrors}
					onClearSuccess={() => setSuccess(null)}
				/>

				{/* Transaction History Section */}
				{wallet.address && (
					<TransactionList
						transactions={transactions}
						isLoading={isLoadingTx}
						wallet={wallet}
					/>
				)}

				{/* Footer */}
				<div className="mt-6 bg-white/5 backdrop-blur-lg rounded-lg p-4 border border-white/10">
					<p className="text-gray-400 text-sm text-center">
						Crafted with <span style={{ color: '#e25555' }}>&hearts;</span> by &lt;<strong>Mhel</strong> /&gt;
					</p>
				</div>
			</div>
		</div>
	);
};

export default EthereumWalletInterface;