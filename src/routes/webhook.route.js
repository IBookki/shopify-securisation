import express from "express";
import {
  validateWebhookSignature,
  processOrderCreated,
} from "../services/webhook.service.js";

const router = express.Router();


router.post(
  "/webhooks/shopify-sales",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const hmacHeader = req.get("X-Shopify-Hmac-Sha256");
      const shopifyTopic = req.get("X-Shopify-Topic");
      const shopifyDomain = req.get("X-Shopify-Shop-Domain");

      console.log(
        `[Webhook] Received from ${shopifyDomain}, topic: ${shopifyTopic}`
      );

      const rawBody = req.body.toString("utf8");
      const isValid = validateWebhookSignature(rawBody, hmacHeader);

      if (!isValid) {
        console.error("[Webhook] Invalid HMAC signature");
        return res.status(401).json({
          error: "Unauthorized",
          message: "Invalid webhook signature",
        });
      }

      console.log("[Webhook] HMAC signature validated successfully");

      const orderData = JSON.parse(rawBody);

      if (shopifyTopic !== "orders/create") {
        console.warn(`[Webhook] Unexpected topic: ${shopifyTopic}`);
        return res.status(400).json({
          error: "Bad Request",
          message: "This endpoint only handles orders/create webhooks",
        });
      }

      const result = await processOrderCreated(orderData);

      console.log(`[Webhook] Order ${orderData.id} processed:`, {
        itemsProcessed: result.itemsProcessed,
        successCount: result.successCount,
        failureCount: result.failureCount,
      });

      return res.status(200).json({
        success: true,
        message: "Webhook processed successfully",
        orderId: orderData.id,
        summary: {
          itemsProcessed: result.itemsProcessed,
          successCount: result.successCount,
          failureCount: result.failureCount,
        },
      });
    } catch (error) {
      console.error("[Webhook] Error processing webhook:", error);


      return res.status(200).json({
        success: false,
        error: "Internal processing error",
        message: error.message,
      });
    }
  }
);

export default router;
