import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { verifyApiKey } from "../services/apikey.service.js";

export async function authMiddleware(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token provided" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const result = await query(
      `SELECT users.id,
              users.email,
              users.name,
              users.token_version,
              roles.name AS role,
              roles.can_get_my_user,
              roles.can_get_users,
              roles.can_post_products
       FROM users
       JOIN roles ON roles.id = users.role_id
       WHERE users.id = $1`,
      [payload.userId]
    );

    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "User not found" });

    if (user.token_version !== payload.token_version) {
      return res.status(401).json({
        error: "Token invalid (version outdated)",
      });
    }

    req.user = user;
    req.authMethod = "jwt"; 
    next();
  } catch (err) {
    console.error("authMiddleware error:", err);
    res.status(401).json({ error: "Invalid or expired token" });
  }
}


export async function apiKeyMiddleware(req, res, next) {
  try {
    const apiKey = req.headers["x-api-key"];
    if (!apiKey) {
      return res.status(401).json({ error: "No API key provided" });
    }

    const user = await verifyApiKey(apiKey);
    if (!user) {
      return res.status(401).json({ error: "Invalid API key" });
    }

    req.user = user;
    req.authMethod = "apikey";
    next();
  } catch (err) {
    console.error("apiKeyMiddleware error:", err);
    res.status(401).json({ error: "Invalid API key" });
  }
}


export async function dualAuthMiddleware(req, res, next) {

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authMiddleware(req, res, next);
  }


  const apiKey = req.headers["x-api-key"];
  if (apiKey) {
    return apiKeyMiddleware(req, res, next);
  }


  return res.status(401).json({
    error: "Authentication required",
    hint: "Provide either 'Authorization: Bearer <token>' or 'x-api-key: <key>' header",
  });
}
