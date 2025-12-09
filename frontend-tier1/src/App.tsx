import React, { useState, useEffect } from 'react';
import { useWallet } from './hooks/useWallet';
import { useTransactions } from './hooks/useTransactions';
import { Header } from './components/Header';
import { ConnectWallet } from './components/ConnectWallet';
import { WalletInfo } from './components/WalletInfo';
import { TransactionList } from './components/TransactionList';
import { StatusMessage } from './components/StatusMessage';
import './index.css';
import { TokenDashboard } from './components/TokenDashboard';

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
      fetchTransactions(wallet.address, wallet.chainId),
    ]);

    showSuccess('Data refreshed successfully');
  };

  const clearAllErrors = () => {
    clearWalletError();
    clearTxError();
  };

  // SIDE EFFECTS
  // Automatically fetch transactions when wallet connects or changes
  useEffect(() => {
    if (wallet.address && wallet.chainId) {
      fetchTransactions(wallet.address, wallet.chainId);
    } else {
      setTransactions([]);
    }
  }, [wallet.address, wallet.chainId, fetchTransactions, setTransactions]);

  // RENDER UI
  const error = walletError || txError;

  return (
    <div className="flex w-screen min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <Header chainId={wallet.chainId} />

        {/* Global Status Messages */}
        <StatusMessage
          error={error}
          success={success}
          onClearError={clearAllErrors}
          onClearSuccess={() => setSuccess(null)}
        />

        {!wallet.address ? (
          <div className="max-w-2xl mx-auto mt-10">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20 shadow-xl">
              <ConnectWallet
                isConnecting={wallet.isConnecting}
                onConnect={handleConnect}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Left Column: Wallet Info & Actions */}
            <div className="space-y-6">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-xl">
                <WalletInfo
                  wallet={wallet}
                  isRefreshing={isRefreshingWallet || isLoadingTx}
                  onRefresh={handleRefresh}
                  onDisconnect={handleDisconnect}
                />
              </div>
              {/* TOKEN DASHBOARD INTEGRATION
								Only show this component if the wallet is connected (wallet.address exists).
								Pass the address and chainId as props so the dashboard knows which wallet to check.
							*/}
              {wallet.address && (
                <TokenDashboard
                  walletAddress={wallet.address}
                  chainId={wallet.chainId}
                />
              )}
            </div>

            {/* Right Column: Transactions */}
            <div className="h-full">
              <TransactionList
                transactions={transactions}
                isLoading={isLoadingTx}
                wallet={wallet}
              />
            </div>
          </div>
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