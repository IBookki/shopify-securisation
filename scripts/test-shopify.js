// Script de diagnostic pour tester la connexion Shopify
// Usage: node scripts/test-shopify.js

import "dotenv/config";
import { createShopifyProduct } from "../src/services/shopify.service.js";

console.log("🔍 Test de connexion Shopify...\n");
console.log("Configuration:");
console.log(`  SHOPIFY_STORE: ${process.env.SHOPIFY_STORE}`);
console.log(`  SHOPIFY_API_VERSION: ${process.env.SHOPIFY_API_VERSION}`);
console.log(
  `  SHOPIFY_ACCESS_TOKEN: ${process.env.SHOPIFY_ACCESS_TOKEN ? "***" + process.env.SHOPIFY_ACCESS_TOKEN.slice(-4) : "NOT SET"}`
);
console.log(
  `  URL complète: https://${process.env.SHOPIFY_STORE}.myshopify.com/admin/api/${process.env.SHOPIFY_API_VERSION}/\n`
);

const testProduct = {
  name: "Test Product " + Date.now(),
  price: "9.99",
  image_url:
    "https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-image_large.png",
};

console.log("📦 Tentative de création du produit:", testProduct);

try {
  const result = await createShopifyProduct(testProduct);
  console.log("\n✅ Succès! Produit créé dans Shopify:");
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
} catch (error) {
  console.error("\n❌ Erreur lors de la création du produit:\n");

  if (error.response) {
    // Erreur HTTP de Shopify
    console.error("Status:", error.response.status, error.response.statusText);
    console.error("Headers:", JSON.stringify(error.response.headers, null, 2));
    console.error("Body:", JSON.stringify(error.response.data, null, 2));

    if (error.response.status === 401) {
      console.error(
        "\n💡 Suggestion: Le token d'accès est invalide ou a expiré."
      );
      console.error(
        "   Vérifie que SHOPIFY_ACCESS_TOKEN est correct et que le token n'a pas été révoqué."
      );
    } else if (error.response.status === 404) {
      console.error(
        "\n💡 Suggestion: Le store ou l'API version est incorrect."
      );
      console.error(
        "   Vérifie SHOPIFY_STORE et SHOPIFY_API_VERSION dans .env"
      );
    } else if (error.response.status === 422) {
      console.error("\n💡 Suggestion: Les données du produit sont invalides.");
      console.error("   Vérifie le format du body envoyé à Shopify.");
    }
  } else if (error.request) {
    // Requête envoyée mais pas de réponse
    console.error("Aucune réponse reçue de Shopify.");
    console.error("Détails:", error.message);
    console.error(
      "\n💡 Suggestion: Problème réseau, DNS, ou firewall. Vérifie ta connexion internet."
    );
  } else {
    // Erreur lors de la configuration de la requête
    console.error("Erreur:", error.message);
    console.error(
      "\n💡 Suggestion: Vérifie que les variables d'environnement sont correctement définies."
    );
  }

  console.error("\nStack trace complet:");
  console.error(error);
  process.exit(1);
}
