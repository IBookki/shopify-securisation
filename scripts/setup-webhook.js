import "dotenv/config";
import axios from "axios";

/**
 * Script pour enregistrer un webhook Shopify
 * Utilise l'API Admin Shopify pour créer un webhook sur orders/create
 */

const SHOPIFY_STORE = process.env.SHOPIFY_STORE;
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || "2025-10";
const WEBHOOK_URL =
  process.env.WEBHOOK_URL || "https://votre-domaine.com/webhooks/shopify-sales";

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

/**
 * Liste les webhooks existants
 */
async function listWebhooks() {
  try {
    const response = await shopifyClient.get("/webhooks.json");
    return response.data.webhooks;
  } catch (error) {
    console.error(
      "Error listing webhooks:",
      error.response?.data || error.message
    );
    throw error;
  }
}

/**
 * Crée un webhook pour orders/create
 */
async function createWebhook() {
  try {
    const response = await shopifyClient.post("/webhooks.json", {
      webhook: {
        topic: "orders/create",
        address: WEBHOOK_URL,
        format: "json",
      },
    });
    return response.data.webhook;
  } catch (error) {
    console.error(
      "Error creating webhook:",
      error.response?.data || error.message
    );
    throw error;
  }
}

/**
 * Supprime un webhook par ID
 */
async function deleteWebhook(webhookId) {
  try {
    await shopifyClient.delete(`/webhooks/${webhookId}.json`);
    return true;
  } catch (error) {
    console.error(
      "Error deleting webhook:",
      error.response?.data || error.message
    );
    throw error;
  }
}

/**
 * Script principal
 */
async function main() {
  console.log("Configuration du webhook Shopify");
  console.log("Store:", SHOPIFY_STORE);
  console.log("Webhook URL:", WEBHOOK_URL);
  console.log("");

  console.log("1. Liste des webhooks existants...");
  const existingWebhooks = await listWebhooks();

  if (existingWebhooks.length > 0) {
    console.log(`   Trouve: ${existingWebhooks.length} webhook(s)`);
    existingWebhooks.forEach((webhook) => {
      console.log(`   - ID: ${webhook.id}`);
      console.log(`     Topic: ${webhook.topic}`);
      console.log(`     Address: ${webhook.address}`);
      console.log(`     Created: ${webhook.created_at}`);
    });

    // Vérifier si un webhook orders/create existe déjà pour cette URL
    const existingOrderWebhook = existingWebhooks.find(
      (w) => w.topic === "orders/create" && w.address === WEBHOOK_URL
    );

    if (existingOrderWebhook) {
      console.log("");
      console.log(
        "SUCCESS: Le webhook orders/create existe deja pour cette URL"
      );
      console.log("Webhook ID:", existingOrderWebhook.id);
      return;
    }

    // Demander si on doit supprimer les anciens webhooks orders/create
    const oldOrderWebhooks = existingWebhooks.filter(
      (w) => w.topic === "orders/create"
    );
    if (oldOrderWebhooks.length > 0) {
      console.log("");
      console.log(
        "ATTENTION: Webhooks orders/create existants avec URLs differentes:"
      );
      oldOrderWebhooks.forEach((w) => {
        console.log(`   - ID ${w.id}: ${w.address}`);
      });
      console.log("");
      console.log("Pour les supprimer, execute:");
      oldOrderWebhooks.forEach((w) => {
        console.log(`   node scripts/delete-webhook.js ${w.id}`);
      });
    }
  } else {
    console.log("   Aucun webhook existant");
  }

  console.log("");
  console.log("2. Creation du webhook orders/create...");
  const newWebhook = await createWebhook();

  console.log("");
  console.log("SUCCESS: Webhook cree avec succes");
  console.log("");
  console.log("Details:");
  console.log("   ID:", newWebhook.id);
  console.log("   Topic:", newWebhook.topic);
  console.log("   Address:", newWebhook.address);
  console.log("   Format:", newWebhook.format);
  console.log("   Created:", newWebhook.created_at);
  console.log("");
  console.log("IMPORTANT:");
  console.log("1. Ajoute SHOPIFY_WEBHOOK_SECRET a ton .env");
  console.log(
    "2. Genere un secret avec: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
  );
  console.log(
    "3. Configure le meme secret dans Shopify Admin > Settings > Notifications > Webhooks"
  );
  console.log("");
  console.log("Pour tester le webhook:");
  console.log("   - Cree une commande de test sur Shopify");
  console.log("   - Verifie les logs de ton serveur");
  console.log("   - Verifie que sales_count a ete incremente dans Supabase");
}

main().catch((error) => {
  console.error("");
  console.error("ERREUR:", error.message);
  process.exit(1);
});
