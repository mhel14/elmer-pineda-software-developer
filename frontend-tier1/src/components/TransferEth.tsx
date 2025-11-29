import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { ExternalLink } from 'lucide-react';

interface TransferEthProps {
  walletAddress: string | null;
  chainId: number | null;
}

export const TransferEth: React.FC<TransferEthProps> = ({ walletAddress, chainId }) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successHash, setSuccessHash] = useState<string | null>(null);

  // Auto-clear messages after 7 seconds
  useEffect(() => {
    if (error || successHash) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessHash(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [error, successHash]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !window.ethereum) return;

    setIsLoading(true);
    setError(null);
    setSuccessHash(null);

    try {
      // Validate inputs
      if (!ethers.isAddress(recipient)) {
        throw new Error('Invalid recipient address');
      }
      if (!amount || parseFloat(amount) <= 0) {
        throw new Error('Invalid amount');
      }

      // Initialize provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Send transaction
      const tx = await signer.sendTransaction({
        to: recipient,
        value: ethers.parseEther(amount)
      });

      setSuccessHash(tx.hash);
      setRecipient('');
      setAmount('');
    } catch (err: any) {
      console.error('Transfer error:', err);
      if (err.code === 'ACTION_REJECTED') {
        setError('Transaction rejected by user.');
      } else {
        setError(err.message || 'Failed to send transaction.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!walletAddress) return null;

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
      <h2 className="text-xl font-bold text-white mb-4">Transfer ETH</h2>

      <form onSubmit={handleTransfer} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Recipient Address
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Amount (ETH)
          </label>
          <input
            type="number"
            step="0.0001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            disabled={isLoading}
          />
        </div>

        {error && (
          <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {successHash && (
          <div className="p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200 text-sm break-all">
            Transaction sent!
            <a
              href={`https://${chainId === 1 ? '' : 'sepolia.'}etherscan.io/tx/${successHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 text-xs flex items-center gap-1 justify-end mt-1"
            >
              Hash: {successHash}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !recipient || !amount}
          className="w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Sending...' : 'Send ETH'}
        </button>
      </form>
    </div>
  );
};
