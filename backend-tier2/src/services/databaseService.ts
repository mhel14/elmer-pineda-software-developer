import { Pool, type QueryResult, type QueryResultRow } from 'pg'

let pool: Pool | null = null;

export const initDatabase = (): Pool => {
  if(pool) return pool;

  pool = new Pool({
    connectionString: process.env.DATABASE_URL
  })

  pool.on('error', (err) => {
    console.error('Unexpected database error:', err);
  });

  console.log('PostgreSQL pool initialized');
  return pool;
}

export const getPool = (): Pool => {
  if(!pool) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return pool
}

// export const query = async <T extends QueryResultRow = any>(
//   text: string,
//   params?: any[]
// ): Promise<QueryResult<T>> => {
//   const client = getPool();
//   return await client.query<T>(text, params)
// }

//Close database connection pool
export const closeDatabase = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database connection pool closed');
  }
};

export interface BalanceHistory {
  id: number
  address: string
  balance: string
  timestamp: Date
}

export const createBalanceHistoryTable = async (): Promise<void> => {
  const pool = getPool();

  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS balance_history (
      id SERIAL PRIMARY KEY,
      address VARCHAR(42) NOT NULL,
      balance VARCHAR(78) NOT NULL,
      timestamp TIMESTAMP NOT NULL
    )
  `;

  await pool.query(createTableQuery);
  console.log("Balance History table is created/verified!")
}

export const insertBalanceHistory = async (
  address: string,
  balance: string,
): Promise<BalanceHistory> => {
  const pool = getPool();
  const insertQuery = `
    INSERT INTO balance_history (address, balance, timestamp) VALUES ($1, $2, NOW())
    RETURNING *
  `
  const result = await pool.query(insertQuery, [address.toLowerCase(), balance])

  return result.rows[0]
}

export const getBalanceHistory = async (
  address: string,
  limit: number = 100
): Promise<BalanceHistory[]> => {
  const pool = getPool();
  
  const result = await pool.query(
    `SELECT * FROM balance_history WHERE address=$1 ORDER BY timestamp DESC LIMIT $2`,
    [address.toLowerCase(), limit]
  );

  return result.rows
}