// Script de test du système d'API Keys
// Usage: node scripts/test-api-keys.js

import "dotenv/config";
import axios from "axios";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const TEST_USER = {
  email: "zoro@roronoa.com",
  password: "123456",
};

console.log("Test du système d'authentification dual (JWT + API Keys)\n");
console.log(`Base URL: ${BASE_URL}\n`);
console.log(
  "===============================================================\n"
);

let jwtToken = null;
let apiKey = null;
let apiKeyId = null;

// Étape 1: Login avec JWT
async function loginWithJWT() {
  console.log("ÉTAPE 1: Login avec JWT");
  console.log(`POST ${BASE_URL}/auth/login`);
  console.log(`Body: ${JSON.stringify(TEST_USER)}\n`);

  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    jwtToken = response.data.token;
    console.log("Login réussi!");
    console.log(
      `Token JWT: ${jwtToken.substring(0, 20)}...${jwtToken.substring(jwtToken.length - 10)}\n`
    );
    return true;
  } catch (error) {
    console.error("Échec du login:", error.response?.data || error.message);
    return false;
  }
}

// Étape 2: Créer une clé API
async function createApiKey() {
  console.log(
    "===============================================================\n"
  );
  console.log("ÉTAPE 2: Créer une clé API (avec JWT)");
  console.log(`POST ${BASE_URL}/api-keys`);
  console.log(`Header: Authorization: Bearer <jwt_token>`);
  console.log(`Body: { "name": "Test Integration ${Date.now()}" }\n`);

  try {
    const response = await axios.post(
      `${BASE_URL}/api-keys`,
      { name: `Test Integration ${Date.now()}` },
      { headers: { Authorization: `Bearer ${jwtToken}` } }
    );

    apiKey = response.data.key;
    apiKeyId = response.data.id;

    console.log("Clé API créée avec succès!");
    console.log(JSON.stringify(response.data, null, 2));
    console.log(
      "\nIMPORTANT: Sauvegarde cette clé, elle ne sera plus jamais affichée!\n"
    );
    return true;
  } catch (error) {
    console.error("Échec de création:", error.response?.data || error.message);
    return false;
  }
}

// Étape 3: Lister les clés API
async function listApiKeys() {
  console.log(
    "===============================================================\n"
  );
  console.log("ÉTAPE 3: Lister mes clés API (avec JWT)");
  console.log(`GET ${BASE_URL}/api-keys`);
  console.log(`Header: Authorization: Bearer <jwt_token>\n`);

  try {
    const response = await axios.get(`${BASE_URL}/api-keys`, {
      headers: { Authorization: `Bearer ${jwtToken}` },
    });

    console.log("Liste récupérée:");
    console.log(JSON.stringify(response.data, null, 2));
    console.log(`\nTotal: ${response.data.length} clé(s)\n`);
    return true;
  } catch (error) {
    console.error("Échec:", error.response?.data || error.message);
    return false;
  }
}

// Étape 4: Créer un produit avec JWT
async function createProductWithJWT() {
  console.log(
    "===============================================================\n"
  );
  console.log("ÉTAPE 4: Créer un produit avec JWT");
  console.log(`POST ${BASE_URL}/products`);
  console.log(`Header: Authorization: Bearer <jwt_token>`);
  console.log(`Body: { "name": "Product via JWT", "price": "29.99" }\n`);

  try {
    const response = await axios.post(
      `${BASE_URL}/products`,
      { name: `Product via JWT ${Date.now()}`, price: "29.99" },
      { headers: { Authorization: `Bearer ${jwtToken}` } }
    );

    console.log("Produit créé avec JWT!");
    console.log(JSON.stringify(response.data, null, 2));
    console.log();
    return true;
  } catch (error) {
    console.error("Échec:", error.response?.data || error.message);
    return false;
  }
}

// Étape 5: Créer un produit avec API Key
async function createProductWithApiKey() {
  console.log(
    "===============================================================\n"
  );
  console.log(
    "ÉTAPE 5: Créer un produit avec API Key (authentification externe)"
  );
  console.log(`POST ${BASE_URL}/products`);
  console.log(`Header: x-api-key: ${apiKey.substring(0, 15)}...`);
  console.log(`Body: { "name": "Product via API Key", "price": "39.99" }\n`);

  try {
    const response = await axios.post(
      `${BASE_URL}/products`,
      { name: `Product via API Key ${Date.now()}`, price: "39.99" },
      { headers: { "x-api-key": apiKey } }
    );

    console.log("Produit créé avec API Key!");
    console.log(JSON.stringify(response.data, null, 2));
    console.log();
    return true;
  } catch (error) {
    console.error("Échec:", error.response?.data || error.message);
    return false;
  }
}

// Étape 6: Tester une clé invalide
async function testInvalidApiKey() {
  console.log(
    "===============================================================\n"
  );
  console.log("ÉTAPE 6: Tester avec une clé API invalide (doit échouer)");
  console.log(`POST ${BASE_URL}/products`);
  console.log(`Header: x-api-key: sk_live_invalid123\n`);

  try {
    await axios.post(
      `${BASE_URL}/products`,
      { name: "Test Invalid", price: "9.99" },
      { headers: { "x-api-key": "sk_live_invalid123" } }
    );

    console.log("ERREUR: La requête aurait dû échouer!\n");
    return false;
  } catch (error) {
    if (error.response?.status === 401) {
      console.log("Rejet correct de la clé invalide!");
      console.log(JSON.stringify(error.response.data, null, 2));
      console.log();
      return true;
    }
    console.error("Erreur inattendue:", error.message);
    return false;
  }
}

// Étape 7: Supprimer la clé API
async function deleteApiKey() {
  console.log(
    "===============================================================\n"
  );
  console.log("ÉTAPE 7: Supprimer la clé API de test");
  console.log(`DELETE ${BASE_URL}/api-keys/${apiKeyId}`);
  console.log(`Header: Authorization: Bearer <jwt_token>\n`);

  try {
    const response = await axios.delete(`${BASE_URL}/api-keys/${apiKeyId}`, {
      headers: { Authorization: `Bearer ${jwtToken}` },
    });

    console.log("Clé supprimée:");
    console.log(JSON.stringify(response.data, null, 2));
    console.log();
    return true;
  } catch (error) {
    console.error("Échec:", error.response?.data || error.message);
    return false;
  }
}

// Exécution du scénario de test
async function runTests() {
  const results = {
    total: 7,
    passed: 0,
    failed: 0,
  };

  if (await loginWithJWT()) results.passed++;
  else results.failed++;
  if (await createApiKey()) results.passed++;
  else results.failed++;
  if (await listApiKeys()) results.passed++;
  else results.failed++;
  if (await createProductWithJWT()) results.passed++;
  else results.failed++;
  if (await createProductWithApiKey()) results.passed++;
  else results.failed++;
  if (await testInvalidApiKey()) results.passed++;
  else results.failed++;
  if (await deleteApiKey()) results.passed++;
  else results.failed++;

  console.log(
    "===============================================================\n"
  );
  console.log("RÉSULTATS DES TESTS\n");
  console.log(`Réussis: ${results.passed}/${results.total}`);
  console.log(`Échoués: ${results.failed}/${results.total}\n`);

  if (results.failed === 0) {
    console.log(
      "Tous les tests sont passés! Le système d'API Keys fonctionne correctement.\n"
    );
    process.exit(0);
  } else {
    console.log(
      "Certains tests ont échoué. Vérifie que le serveur est démarré et configuré correctement.\n"
    );
    process.exit(1);
  }
}

runTests().catch((error) => {
  console.error("\nErreur fatale:", error.message);
  process.exit(1);
});
