/**
 * TOKEN CONTROLLER
 * 
 * This module contains the request handlers (controllers) for token-related endpoints.
 * Controllers handle HTTP requests, call the appropriate service methods,
 * and format the responses.
 */

import { Request, Response } from 'express';
import { TokenService } from '../services/tokenService';

// Create a single instance of TokenService to reuse across requests
const tokenService = new TokenService();

/**
 * GET /api/token/details/:address
 * GET /api/token/details?address=0x...
 * 
 * Fetches comprehensive information about the ERC20 token
 * 
 * @param address - Optional token contract address (URL param or query param)
 *                  If not provided, uses the default from environment
 * 
 * Response format:
 * {
 *   success: true,
 *   data: {
 *     name: "Token Name",
 *     symbol: "TKN",
 *     decimals: 18,
 *     totalSupply: "1000000000000000000",
 *     totalSupplyFormatted: "1.0",
 *     contractAddress: "0x...",
 *     owner: "0x..."
 *   }
 * }
 */
export async function getTokenDetails(req: Request, res: Response) {
	try {
		// Get address from URL param or query param
		const address = req.params.address || req.query.address as string;

		if (!address) {
			return res.status(400).json({
				success: false,
				error: 'Address parameter is required',
			});
		}

		const tokenDetails = await tokenService.getTokenDetails(address);

		res.status(200).json({
			success: true,
			data: tokenDetails,
		});
	} catch (error) {
		console.error('Error in getTokenDetails:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to fetch token details',
			message: error instanceof Error ? error.message : 'Unknown error',
		});
	}
}

/**
 * GET /api/token/balance/:address
 * 
 * Fetches the token balance for a specific Ethereum address
 * 
 * @param address - Ethereum address (in URL parameter)
 * 
 * Response format:
 * {
 *   success: true,
 *   data: {
 *     address: "0x...",
 *     balance: "1000000000000000000",
 *     balanceFormatted: "1.0",
 *     symbol: "TKN"
 *   }
 * }
 */
export async function getUserBalance(req: Request, res: Response) {
	try {
		const { address } = req.params;

		// Validate that address parameter exists
		if (!address) {
			return res.status(400).json({
				success: false,
				error: 'Address parameter is required',
			});
		}

		const balance = await tokenService.getUserBalance(address);

		res.status(200).json({
			success: true,
			data: balance,
		});
	} catch (error) {
		console.error('Error in getUserBalance:', error);

		// Check if it's a validation error (invalid address)
		if (error instanceof Error && error.message.includes('Invalid')) {
			return res.status(400).json({
				success: false,
				error: error.message,
			});
		}

		res.status(500).json({
			success: false,
			error: 'Failed to fetch user balance',
			message: error instanceof Error ? error.message : 'Unknown error',
		});
	}
}

/**
 * GET /api/token/transfers?limit=10
 * 
 * Fetches recent Transfer events for the token
 * 
 * @query limit - Optional. Number of recent transfers to return (default: 10)
 * 
 * Response format:
 * {
 *   success: true,
 *   data: [
 *     {
 *       from: "0x...",
 *       to: "0x...",
 *       amount: "1.0",
 *       transactionHash: "0x...",
 *       blockNumber: 12345
 *     }
 *   ]
 * }
 */
export async function getRecentTransfers(req: Request, res: Response) {
	try {
		// Get limit from query parameter, default to 10
		const limit = parseInt(req.query.limit as string) || 10;

		// Validate limit (max 100 to prevent excessive queries)
		if (limit < 1 || limit > 100) {
			return res.status(400).json({
				success: false,
				error: 'Limit must be between 1 and 100',
			});
		}

		const transfers = await tokenService.getRecentTransfers(limit);

		res.status(200).json({
			success: true,
			data: transfers,
			count: transfers.length,
		});
	} catch (error) {
		console.error('Error in getRecentTransfers:', error);
		res.status(500).json({
			success: false,
			error: 'Failed to fetch recent transfers',
			message: error instanceof Error ? error.message : 'Unknown error',
		});
	}
}
