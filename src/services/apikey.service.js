import crypto from "crypto";
import { query } from "../config/db.js";


export function generateApiKey() {
  const randomBytes = crypto.randomBytes(32);
  return `sk_live_${randomBytes.toString("hex")}`;
}


export function hashApiKey(apiKey) {
  return crypto.createHash("sha256").update(apiKey).digest("hex");
}

/**
 * Crée une nouvelle clé API pour un utilisateur
 * @returns {Promise<{id, name, key, created_at}>} La clé en clair est retournée UNE SEULE FOIS
 */
export async function createApiKey(userId, name) {
  const apiKey = generateApiKey();
  const keyHash = hashApiKey(apiKey);

  const result = await query(
    `INSERT INTO api_keys (user_id, name, key_hash)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, name, created_at`,
    [userId, name, keyHash]
  );

  return {
    ...result.rows[0],
    key: apiKey,
  };
}


export async function listApiKeys(userId) {
  const result = await query(
    `SELECT id, name, created_at, last_used_at
     FROM api_keys
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
}


export async function deleteApiKey(userId, apiKeyId) {
  const result = await query(
    `DELETE FROM api_keys
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [apiKeyId, userId]
  );

  if (result.rows.length === 0) {
    throw new Error("API key not found or access denied");
  }

  return { success: true, id: apiKeyId };
}


export async function verifyApiKey(apiKey) {
  if (!apiKey || !apiKey.startsWith("sk_live_")) {
    return null;
  }

  const keyHash = hashApiKey(apiKey);

  const result = await query(
    `SELECT api_keys.id AS api_key_id,
            api_keys.user_id,
            api_keys.name AS api_key_name,
            users.id,
            users.email,
            users.name,
            roles.name AS role,
            roles.can_get_my_user,
            roles.can_get_users,
            roles.can_post_products
     FROM api_keys
     JOIN users ON users.id = api_keys.user_id
     JOIN roles ON roles.id = users.role_id
     WHERE api_keys.key_hash = $1`,
    [keyHash]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];

  // Mise à jour asynchrone du timestamp (non bloquant)
  query(`UPDATE api_keys SET last_used_at = NOW() WHERE id = $1`, [
    user.api_key_id,
  ]).catch((err) => console.error("Failed to update last_used_at:", err));

  return user;
}
