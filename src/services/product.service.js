import { query } from '../config/db.js';

export async function saveProductToDB({ shopify_id, name, price, userId, image_url }) {
  const result = await query(
    `INSERT INTO products (shopify_id, name, price, created_by, image_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, shopify_id, name, price, sales_count, image_url`,
    [shopify_id, name, price, userId, image_url]
  );
  return result.rows[0];
}

export async function getAllProducts() {
  const result = await query('SELECT * FROM products ORDER BY created_at DESC');
  return result.rows;
}

export async function getProductsByUser(userId) {
  const result = await query(
    'SELECT * FROM products WHERE created_by = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}
