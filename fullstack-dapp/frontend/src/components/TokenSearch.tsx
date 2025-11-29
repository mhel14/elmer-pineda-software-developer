import React, { useState } from 'react';
import { Search, Loader2, AlertCircle, Box, Layers, Hash } from 'lucide-react';

interface TokenDetails {
	name: string;
	symbol: string;
	decimals: number;
	totalSupply: string;
	totalSupplyFormatted: string;
	contractAddress: string;
	owner?: string;
}

export const TokenSearch: React.FC = () => {
	const [address, setAddress] = useState('');
	const [tokenData, setTokenData] = useState<TokenDetails | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSearch = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!address) return;

		setLoading(true);
		setError(null);
		setTokenData(null);
		const BACKEND_SERVER_API_URL = import.meta.env.VITE_BACKEND_SERVER_API_URL || 'http://localhost:4000';
		try {
			const response = await fetch(`${BACKEND_SERVER_API_URL}/api/token/details/${address}`);
			const data = await response.json();

			if (!data.success) {
				throw new Error(data.message || data.error || 'Failed to fetch token details');
			}

			setTokenData(data.data);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full max-w-4xl mx-auto mb-8 animate-fade-in">
			<div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-xl">
				<div className="flex items-center gap-3 mb-6">
					<div className="p-3 bg-purple-500/20 rounded-xl">
						<Search className="w-6 h-6 text-purple-400" />
					</div>
					<div>
						<h2 className="text-xl font-bold text-white">Token Explorer</h2>
						<p className="text-gray-400 text-sm">Search any ERC20 token on Sepolia</p>
					</div>
				</div>

				<form onSubmit={handleSearch} className="relative mb-6">
					<input
						type="text"
						value={address}
						onChange={(e) => setAddress(e.target.value)}
						placeholder="Enter Token Contract Address (0x...)"
						className="w-full bg-black/20 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all"
					/>
					<Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
					<button
						type="submit"
						disabled={loading || !address}
						className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
					</button>
				</form>

				{error && (
					<div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3 text-red-400 mb-6 animate-fade-in">
						<AlertCircle className="w-5 h-5 flex-shrink-0" />
						<p className="text-sm">{error}</p>
					</div>
				)}

				{tokenData && (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
						{/* Token Identity */}
						<div className="bg-white/5 rounded-xl p-4 border border-white/5">
							<div className="flex items-center gap-2 mb-3 text-purple-400">
								<Box className="w-4 h-4" />
								<span className="text-sm font-medium">Token Identity</span>
							</div>
							<div className="space-y-2">
								<div>
									<span className="text-gray-500 text-xs uppercase tracking-wider">Name</span>
									<p className="text-white font-medium text-lg">{tokenData.name}</p>
								</div>
								<div>
									<span className="text-gray-500 text-xs uppercase tracking-wider">Symbol</span>
									<p className="text-white font-medium">{tokenData.symbol}</p>
								</div>
							</div>
						</div>

						{/* Supply Info */}
						<div className="bg-white/5 rounded-xl p-4 border border-white/5">
							<div className="flex items-center gap-2 mb-3 text-blue-400">
								<Layers className="w-4 h-4" />
								<span className="text-sm font-medium">Supply Information</span>
							</div>
							<div className="space-y-2">
								<div>
									<span className="text-gray-500 text-xs uppercase tracking-wider">Total Supply</span>
									<p className="text-white font-medium text-lg">{tokenData.totalSupplyFormatted}</p>
								</div>
								<div>
									<span className="text-gray-500 text-xs uppercase tracking-wider">Decimals</span>
									<p className="text-white font-medium">{tokenData.decimals}</p>
								</div>
							</div>
						</div>

						{/* Contract Info */}
						<div className="bg-white/5 rounded-xl p-4 border border-white/5 md:col-span-2">
							<div className="flex items-center gap-2 mb-3 text-green-400">
								<Hash className="w-4 h-4" />
								<span className="text-sm font-medium">Contract Details</span>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<span className="text-gray-500 text-xs uppercase tracking-wider">Contract Address</span>
									<p className="text-white font-mono text-sm truncate" title={tokenData.contractAddress}>
										{tokenData.contractAddress}
									</p>
								</div>
								{tokenData.owner && (
									<div>
										<span className="text-gray-500 text-xs uppercase tracking-wider">Owner Address</span>
										<p className="text-white font-mono text-sm truncate" title={tokenData.owner}>
											{tokenData.owner}
										</p>
									</div>
								)}
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};
