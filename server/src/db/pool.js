import pg from 'pg';
import { config } from '../config.js';

// One pool for the whole app, reached only through DATABASE_URL.
// Every query passes request data as $1, $2 ... parameters, never inside the SQL string.
let pool;

export function getPool() {
  if (!pool) pool = new pg.Pool({ connectionString: config.databaseUrl });
  return pool;
}

export function query(text, params = []) {
  return getPool().query(text, params);
}

export async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
