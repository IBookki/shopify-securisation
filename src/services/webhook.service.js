import crypto from "crypto";
import { query } from "../config/db.js";

export function validateWebhookSignature(body, hmacHeader) {
  if (!hmacHeader) {
    return false;
  }

  const shopifySecret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!shopifySecret) {
    throw new Error("SHOPIFY_WEBHOOK_SECRET is not configured");
  }

  const hash = crypto
    .createHmac("sha256", shopifySecret)
    .update(body, "utf8")
    .digest("base64");

  return hash === hmacHeader;
}

export async function processOrderCreated(orderData) {
  const { id: orderId, line_items } = orderData;

  if (!line_items || line_items.length === 0) {
    return {
      success: true,
      message: "No line items in order",
      orderId,
      itemsProcessed: 0,
    };
  }

  const results = [];

  for (const item of line_items) {
    const { product_id, quantity } = item;

    if (!product_id || !quantity) {
      results.push({
        product_id,
        success: false,
        error: "Missing product_id or quantity",
      });
      continue;
    }

    try {
      const result = await query(
        `UPDATE products 
         SET sales_count = sales_count + $1,
             updated_at = NOW()
         WHERE shopify_id = $2
         RETURNING id, shopify_id, name, sales_count`,
        [quantity, product_id.toString()]
      );

      if (result.rows.length === 0) {
        results.push({
          product_id,
          quantity,
          success: false,
          error: "Product not found in database",
        });
      } else {
        results.push({
          product_id,
          quantity,
          success: true,
          product: result.rows[0],
        });
      }
    } catch (error) {
      results.push({
        product_id,
        quantity,
        success: false,
        error: error.message,
      });
    }
  }

  const successCount = results.filter((r) => r.success).length;
  const failureCount = results.filter((r) => !r.success).length;

  return {
    success: failureCount === 0,
    orderId,
    itemsProcessed: line_items.length,
    successCount,
    failureCount,
    results,
  };
}

export async function getWebhookLog(shopifyOrderId) {
  const result = await query(
    "SELECT * FROM webhook_logs WHERE shopify_order_id = $1",
    [shopifyOrderId]
  );
  return result.rows[0] || null;
}

export async function logWebhook(webhookData) {
  const { orderId, topic, processed, error } = webhookData;

  const result = await query(
    `INSERT INTO webhook_logs (shopify_order_id, topic, processed, error_message, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING *`,
    [orderId, topic, processed, error || null]
  );

  return result.rows[0];
}
