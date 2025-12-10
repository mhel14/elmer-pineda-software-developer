import React, { useState } from 'react';
import { Coins, ExternalLink, RefreshCw, Send } from 'lucide-react';
import { useToken } from '../hooks/useToken';

interface TokenDashboardProps {
  walletAddress: string | null;
  chainId: number | null;
}

/**
 * COMPONENT: TokenDashboard
 * 
 * Handles the UI for interacting with your custom ERC20 token.
 * Demonstrates how to:
 * 1. Display data fetched from the blockchain (Balance, Symbol)
 * 2. Handle user input for minting transactions
 * 3. Show loading and error states during async operations
 */
export const TokenDashboard: React.FC<TokenDashboardProps> = ({ walletAddress, chainId }) => {
  // Custom hook to get token data and functions
  const { balance, symbol, name, totalSupply, isOwner, isMinting, error, lastTx, mintToken, refreshTokenBalance, isFetching } = useToken(walletAddress, chainId);

  // Local state for the form input
  const [mintAmount, setMintAmount] = useState('');

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintAmount) return;

    const success = await mintToken(mintAmount);

    if (success) {
      setMintAmount('');
    }
  };

  if (!symbol && !balance) return

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Coins className="text-yellow-400" />
          Token Dashboard
          {isOwner && (
            <span className="bg-yellow-500/20 text-yellow-300 text-xs px-2 py-1 rounded-full border border-yellow-500/30">
              Owner
            </span>
          )}
        </h2>
        <button
          onClick={() => refreshTokenBalance()}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
          title="Refresh Balance"
        >
          <RefreshCw className={`w-4 h-4 text-gray-400 ${isFetching && 'animate-spin'}`} />
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4 text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Info Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Symbol Card */}
        <div className="bg-black/20 rounded-lg p-4">
          <span className="text-gray-400 text-sm block mb-1">Token Symbol</span>
          <p className="text-white text-xl font-bold">{symbol || '...'}</p>
        </div>

        {/* Balance Card */}
        <div className="bg-black/20 rounded-lg p-4">
          <span className="text-gray-400 text-sm block mb-1">Your Balance</span>
          <p className="text-white text-xl font-bold">
            {balance !== null ? balance : '0'}
          </p>
        </div>
      </div>

      {/* Minting Form */}
      <form onSubmit={handleMint} className="bg-black/20 rounded-lg p-4">
        <h3 className="text-white font-medium mb-3 flex items-center justify-between">
          Mint Tokens
          {!isOwner && (
            <span className="text-xs text-gray-500 font-normal">
              (Only Owner)
            </span>
          )}
        </h3>
        <div className="flex gap-2">
          <input
            type="number"
            value={mintAmount}
            onChange={(e) => setMintAmount(e.target.value)}
            placeholder={isOwner ? "Amount to mint" : "Minting restricted to owner"}
            className="flex-1 bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            min="0"
            step="any"
            disabled={isMinting} // || !isOwner} // Disable input while transaction is pending or if not owner
          />
          <button
            type="submit"
            disabled={isMinting || !mintAmount} // || !isOwner}
            className="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed text-black font-bold px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            {isMinting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Minting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Mint
              </>
            )}
          </button>
        </div>
      </form>

      {/* Last Transaction Info */}
      {lastTx && (
        <div className={`mt-4 border rounded-lg p-4 animate-fade-in ${lastTx.type === 'minted'
          ? 'bg-yellow-500/10 border-yellow-500/20'
          : lastTx.type === 'received'
            ? 'bg-green-500/10 border-green-500/20'
            : 'bg-blue-500/10 border-blue-500/20'
          }`}>
          <h4 className={`${lastTx.type === 'minted'
            ? 'text-yellow-300'
            : lastTx.type === 'received' ? 'text-green-300' : 'text-blue-300'
            } text-sm font-medium mb-2`}>
            {lastTx.type === 'minted' ? '🎉 Token Minted Successfully!' : 'Latest Activity'}
          </h4>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400 capitalize">{lastTx.type === 'minted' ? 'Amount Minted' : lastTx.type}</span>
            <span className="text-white font-bold">
              {lastTx.type === 'sent' ? '-' : '+'}{lastTx.amount} {symbol}
            </span>
          </div>
          {lastTx.type === 'minted' && name && totalSupply && (
            <>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-400">Token Name</span>
                <span className="text-white font-medium">{name}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-400">Total Supply</span>
                <span className="text-white font-medium">{totalSupply} {symbol}</span>
              </div>
            </>
          )}
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-gray-400">Transaction</span>
            <a
              href={`https://${chainId === 1 ? '' : 'sepolia.'}etherscan.io/tx/${lastTx.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${lastTx.type === 'minted'
                ? 'text-yellow-400 hover:text-yellow-300'
                : lastTx.type === 'received' ? 'text-green-400 hover:text-green-300' : 'text-blue-400 hover:text-blue-300'
                } truncate max-w-[200px]`}
            >
              {lastTx.hash}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
