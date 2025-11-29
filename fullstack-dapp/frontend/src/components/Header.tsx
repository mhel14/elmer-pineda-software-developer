import React from 'react';
import { Wallet } from 'lucide-react';
import { getNetworkName } from '../utils/formatters';

interface HeaderProps {
  chainId: number | null;
}

export const Header: React.FC<HeaderProps> = ({ chainId }) => {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Wallet className="w-8 h-8 text-purple-400" />
          <h1 className="text-2xl font-bold text-white">Token Scanner with Minting Feature</h1>
        </div>

        {/* Network indicator - only shown when connected */}
        {chainId && (
          <div className="bg-purple-500/20 px-4 py-2 rounded-lg border border-purple-400/30">
            <span className="text-purple-200 text-sm font-medium">
              {getNetworkName(chainId)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
