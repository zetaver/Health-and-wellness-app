const { Pool } = require('pg');
const winston = require('winston');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'health_wellness_db',
  user: process.env.DB_USER || 'health_user',
  password: process.env.DB_PASSWORD || 'password',
  max: 20, // Maximum number of clients in pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return error after 2 seconds if connection could not be established
  statement_timeout: 10000, // Timeout for each query
  query_timeout: 10000,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

// Create connection pool
const pool = new Pool(dbConfig);

// Pool error handling
pool.on('error', (err, client) => {
  winston.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Pool connection event logging
pool.on('connect', (client) => {
  winston.info('Database client connected');
});

pool.on('acquire', (client) => {
  winston.debug('Database client acquired');
});

pool.on('remove', (client) => {
  winston.debug('Database client removed');
});

// Test database connection
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    winston.info('Database connection successful:', result.rows[0]);
    client.release();
    return true;
  } catch (err) {
    winston.error('Database connection failed:', err.message);
    return false;
  }
};

// Query helper function with error handling
const query = async (text, params = []) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    winston.debug('Query executed', { text, duration, rows: result.rowCount });
    return result;
  } catch (err) {
    winston.error('Query failed', { text, error: err.message, params });
    throw err;
  }
};

// Transaction helper
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    winston.error('Transaction failed:', err.message);
    throw err;
  } finally {
    client.release();
  }
};

// Graceful shutdown
const closePool = async () => {
  try {
    await pool.end();
    winston.info('Database pool closed gracefully');
  } catch (err) {
    winston.error('Error closing database pool:', err.message);
  }
};

module.exports = {
  pool,
  query,
  transaction,
  testConnection,
  closePool
};