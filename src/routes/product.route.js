import { Router } from "express";
import { dualAuthMiddleware } from "../middlewares/auth-dual.js";
import { requirePermission } from "../middlewares/permissions.js";
import { createShopifyProduct } from "../services/shopify.service.js";
import {
  saveProductToDB,
  getAllProducts,
  getProductsByUser,
} from "../services/product.service.js";

const router = Router();

router.post(
  "/products",
  dualAuthMiddleware, // Accepte JWT OU API Key
  requirePermission("can_post_products"),
  async (req, res) => {
    try {
      const { name, price, image_url } = req.body;
      if (!name || !price) {
        return res.status(400).json({ error: "Name and price are required" });
      }

      // 1️⃣ Créer dans Shopify
      const productShopify = await createShopifyProduct({
        name,
        price,
        image_url,
      });

      // 2️⃣ Sauvegarder dans notre DB
      const saved = await saveProductToDB({
        shopify_id: productShopify.id,
        name,
        price,
        userId: req.user.id,
        image_url,
      });

      res.status(201).json(saved);
    } catch (err) {
      console.error("Error creating product:", err);
      res
        .status(500)
        .json({ error: "Failed to create product", details: err.message });
    }
  }
);

router.get("/products", async (req, res) => {
  const products = await getAllProducts();
  res.json(products);
});

router.get("/my-products", dualAuthMiddleware, async (req, res) => {
  const products = await getProductsByUser(req.user.id);
  res.json(products);
});

export default router;
