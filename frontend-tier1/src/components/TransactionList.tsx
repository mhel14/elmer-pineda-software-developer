import React from 'react';
import { RefreshCw, ExternalLink } from 'lucide-react';
import type { Transaction, WalletState } from '../types';
import { shortenAddress, formatDate, weiToEth } from '../utils/formatters';

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  wallet: WalletState;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  isLoading,
  wallet
}) => {
  if (!wallet.address) return null;

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
      <h2 className="text-xl font-bold text-white mb-4">Recent Transactions</h2>

      {isLoading ? (
        <div className="text-center py-8">
          <RefreshCw className="w-8 h-8 text-purple-400 animate-spin mx-auto mb-2" />
          <p className="text-gray-400">Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-400">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {transactions.map((tx) => (
            <div
              key={tx.hash}
              className="bg-black/20 rounded-lg p-4 hover:bg-black/30 
                     transition-colors duration-200"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {/* Transaction direction indicator */}
                    <span className={`text-xs px-2 py-1 rounded ${tx.from.toLowerCase() === wallet.address?.toLowerCase()
                      ? 'bg-red-500/20 text-red-300'
                      : 'bg-green-500/20 text-green-300'
                      }`}>
                      {tx.from.toLowerCase() === wallet.address?.toLowerCase() ? 'OUT' : 'IN'}
                    </span>

                    {/* Transaction status */}
                    <span className={`text-xs px-2 py-1 rounded ${tx.isError === '0'
                      ? 'bg-green-500/20 text-green-300'
                      : 'bg-red-500/20 text-red-300'
                      }`}>
                      {tx.isError === '0' ? 'Success' : 'Failed'}
                    </span>
                  </div>

                  <p className="text-gray-400 text-sm">
                    From: <span className="text-white font-mono">{shortenAddress(tx.from)}</span>
                  </p>
                  <p className="text-gray-400 text-sm">
                    To: <span className="text-white font-mono">{shortenAddress(tx.to)}</span>
                  </p>
                  <p className="text-gray-500 text-xs mt-1">{formatDate(tx.timeStamp)}</p>
                </div>

                <div className="text-right">
                  <p className="text-white font-bold text-lg">
                    {weiToEth(tx.value)} ETH
                  </p>
                  <a
                    href={`https://${wallet.chainId === 1 ? '' : 'sepolia.'}etherscan.io/tx/${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 hover:text-purple-300 text-xs flex items-center gap-1 justify-end mt-1"
                  >
                    Details
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
