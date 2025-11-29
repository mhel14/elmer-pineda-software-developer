/**
 * ERROR HANDLING MIDDLEWARE
 * 
 * This module provides centralized error handling for the Express application.
 * It catches errors from routes and formats them into consistent JSON responses.
 */

import { Request, Response, NextFunction } from 'express';

/**
 * Global error handler middleware
 * This catches any errors thrown in route handlers
 */
export function errorHandler(
	err: Error,
	req: Request,
	res: Response,
	next: NextFunction
) {
	console.error('Error:', err);

	// Send error response
	res.status(500).json({
		success: false,
		error: 'Internal server error',
		message: process.env.NODE_ENV === 'development' ? err.message : undefined,
	});
}

/**
 * 404 Not Found handler
 * This catches requests to undefined routes
 */
export function notFoundHandler(req: Request, res: Response) {
	res.status(404).json({
		success: false,
		error: 'Route not found',
		path: req.path,
	});
}
