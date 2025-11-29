import React, { useState } from 'react';
import { useWallet } from './hooks/useWallet';
import { Header } from './components/Header';
import { ConnectWallet } from './components/ConnectWallet';
import { WalletInfo } from './components/WalletInfo';

import { StatusMessage } from './components/StatusMessage';
import { TokenDashboard } from './components/TokenDashboard';
import { TokenSearch } from './components/TokenSearch';
import './index.css';

/**
 * ETHEREUM WALLET INTERFACE - COMPLETE DOCUMENTATION
 * 
 * This application demonstrates how to:
 * 1. Connect to Ethereum wallets (MetaMask/WalletConnect)
 * 2. Fetch and display ETH balance
 * 3. Retrieve transaction history
 * 4. Handle errors gracefully
 * 
 * ARCHITECTURE OVERVIEW:
 * - Uses ethers.js v6 for blockchain interactions
 * - React hooks for state management
 * - TypeScript for type safety
 * - Tailwind CSS for styling
 */

const EthereumWalletInterface: React.FC = () => {
  // ------------------------------------------------------------------------
  // STATE MANAGEMENT
  // ------------------------------------------------------------------------

  const {
    wallet,
    error: walletError,
    isRefreshing: isRefreshingWallet,
    connectWallet,
    disconnectWallet,
    refreshBalance,
    clearError: clearWalletError
  } = useWallet();

  const [success, setSuccess] = useState<string | null>(null);

  // ------------------------------------------------------------------------
  // HANDLERS
  // ------------------------------------------------------------------------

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
    showSuccess('Wallet disconnected');
  };

  const handleRefresh = async () => {
    if (!wallet.address || !wallet.chainId) return;

    await Promise.all([
      refreshBalance(),
    ]);

    showSuccess('Data refreshed successfully');
  };

  const clearAllErrors = () => {
    clearWalletError();
  };

  // ------------------------------------------------------------------------
  // RENDER UI
  // ------------------------------------------------------------------------

  const error = walletError;

  return (
    <div className="flex w-screen min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-4xl mx-auto container">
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
            <WalletInfo
              wallet={wallet}
              isRefreshing={isRefreshingWallet}
              onRefresh={handleRefresh}
              onDisconnect={handleDisconnect}
            />
          )}
        </div>

        {/* Status Messages */}
        <StatusMessage
          error={error}
          success={success}
          onClearError={clearAllErrors}
          onClearSuccess={() => setSuccess(null)}
        />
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

        {/* Token Search Feature */}
        <TokenSearch />


        {/* Documentation Footer */}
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