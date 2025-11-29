import React from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { WalletState } from '../types';

interface WalletInfoProps {
	wallet: WalletState;
	isRefreshing: boolean;
	onRefresh: () => void;
	onDisconnect: () => void;
}

export const WalletInfo: React.FC<WalletInfoProps> = ({
	wallet,
	isRefreshing,
	onRefresh,
	onDisconnect
}) => {
	return (
		<div>
			<div className="bg-black/20 rounded-lg p-4 mb-4">
				<div className="flex items-center justify-between mb-2">
					<span className="text-gray-400 text-sm">Wallet Address</span>
					<a
						href={`https://${wallet.chainId === 1 ? '' : 'sepolia.'}etherscan.io/address/${wallet.address}`}
						target="_blank"
						rel="noopener noreferrer"
						className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-sm"
					>
						View on Etherscan
						<ExternalLink className="w-3 h-3" />
					</a>
				</div>
				<p className="text-white font-mono text-lg">{wallet.address}</p>
			</div>

			<div className="bg-black/20 rounded-lg p-4 mb-4">
				<span className="text-gray-400 text-sm block mb-2">Balance</span>
				<p className="text-white text-3xl font-bold">
					{wallet.balance ? `${wallet.balance} ETH` : 'Loading...'}
				</p>
			</div>

			<div className="flex gap-3">
				<button
					onClick={onRefresh}
					disabled={isRefreshing}
					className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 
           text-white px-4 py-2 rounded-lg font-medium
           transition-colors duration-200 flex items-center justify-center gap-2
           disabled:cursor-not-allowed"
				>
					<RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
					{isRefreshing ? 'Refreshing...' : 'Refresh Data'}
				</button>

				<button
					onClick={onDisconnect}
					className="flex-1 bg-red-600 hover:bg-red-700 text-white 
           px-4 py-2 rounded-lg font-medium transition-colors duration-200"
				>
					Disconnect
				</button>
			</div>
		</div>
	);
};
