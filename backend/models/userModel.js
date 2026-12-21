const db = require('../config/db');

async function findByEmail(email) {
  const result = await db.query(
    'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
    [email]
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await db.query(
    'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

async function create({ name, email, password, role = 'user' }) {
  const result = await db.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email.toLowerCase(), password, role]
  );
  return result.rows[0];
}

async function getAllUsers() {
  const result = await db.query(
    `SELECT u.id, u.name, u.email, u.role, u.created_at, u.updated_at,
            COALESCE(p_counts.product_count, 0) AS product_count
     FROM users u
     LEFT JOIN (
       SELECT user_id, COUNT(id) AS product_count
       FROM products
       GROUP BY user_id
     ) p_counts ON p_counts.user_id = u.id
     ORDER BY u.created_at DESC`
  );
  return result.rows;
}

async function updateUser(id, { name, role, password }) {
  const result = await db.query(
    `UPDATE users 
     SET name = COALESCE($1, name),
         role = COALESCE($2, role),
         password = COALESCE($3, password),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING id, name, email, role, updated_at`,
    [name ?? null, role ?? null, password ?? null, id]
  );
  return result.rows[0] || null;
}

async function deleteUser(id) {
  const result = await db.query(
    'DELETE FROM users WHERE id = $1 RETURNING id, email',
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  findByEmail,
  findById,
  create,
  getAllUsers,
  updateUser,
  deleteUser,
};
