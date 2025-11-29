/**
 * TOKEN ROUTES
 * 
 * This module defines the API routes for token-related endpoints.
 * Routes map HTTP methods and paths to controller functions.
 */

import { Router } from 'express';
import * as tokenController from '../controllers/tokenController';

const router = Router();

/**
 * @route   GET /api/token/details
 * @route   GET /api/token/details/:address
 * @desc    Get comprehensive token information
 * @param   address - Optional token contract address
 * @access  Public
 */
router.get('/details/:address', tokenController.getTokenDetails);

/**
 * @route   GET /api/token/balance/:address
 * @desc    Get token balance for a specific address
 * @param   address - Ethereum address
 * @access  Public
 */
router.get('/balance/:address', tokenController.getUserBalance);

/**
 * @route   GET /api/token/transfers
 * @desc    Get recent Transfer events
 * @query   limit - Number of transfers to return (default: 10, max: 100)
 * @access  Public
 */
router.get('/transfers', tokenController.getRecentTransfers);

export default router;
