import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.js";
import {
  createApiKey,
  listApiKeys,
  deleteApiKey,
} from "../services/apikey.service.js";

const router = Router();

/**
 * POST /api-keys - Créer une nouvelle clé API
 * Body: { "name": "Ma clé pour l'intégration X" }
 * Retourne la clé en clair UNE SEULE FOIS
 */
router.post("/api-keys", authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({
        error: "Name is required and must be a non-empty string",
      });
    }

    if (name.length > 255) {
      return res.status(400).json({
        error: "Name must be less than 255 characters",
      });
    }

    const apiKey = await createApiKey(req.user.id, name.trim());

    res.status(201).json({
      id: apiKey.id,
      name: apiKey.name,
      key: apiKey.key,
      created_at: apiKey.created_at,
      warning: "Save this key securely. It will not be shown again.",
    });
  } catch (err) {
    console.error("Error creating API key:", err);

    if (err.code === "23505") {
      return res.status(409).json({
        error: "An API key with this name already exists",
        hint: "Choose a different name",
      });
    }

    res.status(500).json({
      error: "Failed to create API key",
      details: err.message,
    });
  }
});

/**
 * GET /api-keys - Liste toutes les clés API de l'utilisateur
 * Retourne uniquement les métadonnées (pas les clés en clair)
 */
router.get("/api-keys", authMiddleware, async (req, res) => {
  try {
    const apiKeys = await listApiKeys(req.user.id);
    res.json(apiKeys);
  } catch (err) {
    console.error("Error listing API keys:", err);
    res.status(500).json({
      error: "Failed to list API keys",
      details: err.message,
    });
  }
});


router.delete("/api-keys/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return res.status(400).json({ error: "Invalid API key ID format" });
    }

    const result = await deleteApiKey(req.user.id, id);
    res.json({ message: "API key deleted successfully", ...result });
  } catch (err) {
    console.error("Error deleting API key:", err);

    if (err.message.includes("not found")) {
      return res.status(404).json({ error: err.message });
    }

    res.status(500).json({
      error: "Failed to delete API key",
      details: err.message,
    });
  }
});

export default router;
