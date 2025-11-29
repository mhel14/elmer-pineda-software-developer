import React from 'react';
import { Wallet } from 'lucide-react';

interface ConnectWalletProps {
	isConnecting: boolean;
	onConnect: () => void;
}

export const ConnectWallet: React.FC<ConnectWalletProps> = ({ isConnecting, onConnect }) => {
	return (
		<div className="text-center py-8">
			<p className="text-gray-300 mb-6">
				Connect your Ethereum wallet to view balance and transactions
			</p>
			<button
				onClick={onConnect}
				disabled={isConnecting}
				className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 
                    text-white px-8 py-3 rounded-lg font-semibold 
                    transition-all duration-200 transform hover:scale-105
                    disabled:cursor-not-allowed disabled:transform-none
                    flex items-center gap-2 mx-auto cursor-pointer"
			>
				<Wallet className="w-5 h-5" />
				{isConnecting ? 'Connecting...' : 'Connect Wallet'}
			</button>
		</div>
	);
};
