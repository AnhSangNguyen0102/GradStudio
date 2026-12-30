import { query } from '../db/pool.js';

export async function findUserByEmail(email) {
  const { rows } = await query(
    `SELECT id, name, email, password_hash, role, is_active
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email],
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const { rows } = await query(
    `SELECT id, name, email, role, is_active
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] || null;
}
