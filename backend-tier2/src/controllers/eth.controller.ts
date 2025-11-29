import { type Request, type Response } from 'express';
import { ethers } from 'ethers';
import { EthereumServiceType } from '../services/ethereum.service';
import { DatabaseServiceType } from '../services/database.service';

/**
 * Creates the API controller functions.
 * Returns route handlers that have access to the services via closure.
 */
export const createApiController = (ethereumService: EthereumServiceType, db: DatabaseServiceType) => {

	/**
	 * Handles GET request for account data
	 */
	const getAccountData = async (req: Request, res: Response): Promise<void> => {
		try {
			const { address } = req.params;

			// Validate address format
			if (!address || !ethers.isAddress(address)) {
				res.status(400).json({
					success: false,
					error: 'Invalid Ethereum address',
					message: 'Please provide a valid Ethereum address (0x...)',
				});
				return;
			}

			// Fetch account data from Ethereum service
			const data = await ethereumService.getAccountData(address);

			// Send successful response
			res.status(200).json({
				success: true,
				data,
			});
		} catch (error) {
			console.error('❌ Error in getAccountData:', error);

			// Send error response
			res.status(500).json({
				success: false,
				error: 'Internal server error',
				message: error instanceof Error ? error.message : 'Unknown error occurred',
			});
		}
	};

	/**
	 * Handles GET request for balance history
	 */
	const getBalanceHistory = async (req: Request, res: Response): Promise<void> => {
		try {
			const { address } = req.params;
			const limit = parseInt(req.query.limit as string) || 10;

			if (!address || !ethers.isAddress(address)) {
				res.status(400).json({
					success: false,
					error: 'Invalid Ethereum address',
				});
				return;
			}

			const history = await db.getBalanceHistory(address, limit);

			res.status(200).json({
				success: true,
				data: {
					address,
					history,
				},
			});
		} catch (error) {
			console.error('❌ Error in getBalanceHistory:', error);

			res.status(500).json({
				success: false,
				error: 'Internal server error',
				message: error instanceof Error ? error.message : 'Unknown error occurred',
			});
		}
	};

	const healthCheck = async (req: Request, res: Response): Promise<void> => {
		res.status(200).json({
			success: true,
			message: 'Ethereum API is running',
			timestamp: new Date().toISOString(),
		});
	};

	return {
		getAccountData,
		getBalanceHistory,
		healthCheck
	};
};
