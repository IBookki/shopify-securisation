import "dotenv/config";
import axios from "axios";

/**
 * Script pour supprimer un webhook Shopify par ID
 * Usage: node scripts/delete-webhook.js <webhook_id>
 */

const SHOPIFY_STORE = process.env.SHOPIFY_STORE;
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || "2025-10";

const webhookId = process.argv[2];

if (!webhookId) {
  console.error("ERROR: Webhook ID requis");
  console.error("Usage: node scripts/delete-webhook.js <webhook_id>");
  process.exit(1);
}

if (!SHOPIFY_STORE || !SHOPIFY_ACCESS_TOKEN) {
  console.error("ERROR: Missing required environment variables");
  console.error("Required: SHOPIFY_STORE, SHOPIFY_ACCESS_TOKEN");
  process.exit(1);
}

const shopifyClient = axios.create({
  baseURL: `https://${SHOPIFY_STORE}.myshopify.com/admin/api/${SHOPIFY_API_VERSION}`,
  headers: {
    "X-Shopify-Access-Token": SHOPIFY_ACCESS_TOKEN,
    "Content-Type": "application/json",
  },
});

async function deleteWebhook() {
  try {
    await shopifyClient.delete(`/webhooks/${webhookId}.json`);
    console.log(`SUCCESS: Webhook ${webhookId} supprime`);
  } catch (error) {
    console.error("ERROR:", error.response?.data || error.message);
    process.exit(1);
  }
}

deleteWebhook();
