import { Pool } from 'pg';
import { CONFIG } from '../config';
import { BalanceRecord } from '../types';

/**
 * Database service, returns an object containing all database-related functions.
 */
export const createDatabaseService = () => {
	// Create a connection pool to PostgreSQL
	const pool = new Pool({
		connectionString: CONFIG.DATABASE_URL,
	});

	const initializeDatabase = async (): Promise<void> => {
		const createTableQuery = `
      CREATE TABLE IF NOT EXISTS account_balances (
        id SERIAL PRIMARY KEY,
        address VARCHAR(42) NOT NULL,
        balance VARCHAR(100) NOT NULL,
        block_number INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_address ON account_balances(address);
      CREATE INDEX IF NOT EXISTS idx_created_at ON account_balances(created_at);
    `;

		try {
			await pool.query(createTableQuery);
			console.log('✅ Database initialized successfully');
		} catch (error) {
			console.error('❌ Error initializing database:', error);
			throw error;
		}
	};

	/**
	 * Saves an account balance to the database for historical record of balances over time
	 */
	const saveBalance = async (
		address: string,
		balance: string,
		blockNumber: number
	): Promise<void> => {
		const query = `
      INSERT INTO account_balances (address, balance, block_number)
      VALUES ($1, $2, $3)
    `;

		try {
			await pool.query(query, [address, balance, blockNumber]);
			console.log(`💾 Saved balance for ${address} to database`);
		} catch (error) {
			console.error('❌ Error saving balance to database:', error);
		}
	};

	/**
	 * Get the latest balance record for a given address.
	 */
	const getLatestBalance = async (address: string): Promise<BalanceRecord | null> => {
		const query = `
      SELECT * FROM account_balances
      WHERE address = $1
      ORDER BY created_at DESC
      LIMIT 1
    `;

		try {
			const result = await pool.query(query, [address]);
			return result.rows.length > 0 ? result.rows[0] as BalanceRecord : null;
		} catch (error) {
			console.error('❌ Error fetching balance from database:', error);
			return null;
		}
	};

	/**
	 * Get balance history for a given address.
	 */
	const getBalanceHistory = async (address: string, limit: number = 10): Promise<BalanceRecord[]> => {
		const query = `
      SELECT * FROM account_balances
      WHERE address = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;

		try {
			const result = await pool.query<BalanceRecord>(query, [address, limit]);
			return result.rows;
		} catch (error) {
			console.error('❌ Error fetching balance history:', error);
			return [];
		}
	};

	/**
	 * Closes all database connections
	 */
	const close = async (): Promise<void> => {
		await pool.end();
	};

	// Initialize db
	initializeDatabase();

	// Return the public interface
	return {
		saveBalance,
		getLatestBalance,
		getBalanceHistory,
		close
	};
};

export type DatabaseServiceType = ReturnType<typeof createDatabaseService>;
