// Script pour vérifier les permissions de l'utilisateur dans la base de données
// Usage: node scripts/check-user-permissions.js <user_email>

import "dotenv/config";
import { query } from "../src/config/db.js";

const userEmail = process.argv[2];

if (!userEmail) {
  console.error(
    "❌ Usage: node scripts/check-user-permissions.js <user_email>"
  );
  console.error(
    "   Exemple: node scripts/check-user-permissions.js zoro@roronoa.com"
  );
  process.exit(1);
}

console.log(`🔍 Vérification des permissions pour: ${userEmail}\n`);

try {
  const result = await query(
    `SELECT users.id,
            users.email,
            users.name,
            roles.name AS role,
            roles.can_get_my_user,
            roles.can_get_users,
            roles.can_post_products
     FROM users
     JOIN roles ON roles.id = users.role_id
     WHERE users.email = $1`,
    [userEmail]
  );

  if (result.rows.length === 0) {
    console.error(`❌ Utilisateur non trouvé: ${userEmail}`);
    process.exit(1);
  }

  const user = result.rows[0];
  console.log("✅ Utilisateur trouvé:");
  console.log(`   ID: ${user.id}`);
  console.log(`   Nom: ${user.name}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Rôle: ${user.role}\n`);

  console.log("📋 Permissions:");
  console.log(`   can_get_my_user: ${user.can_get_my_user ? "✅" : "❌"}`);
  console.log(`   can_get_users: ${user.can_get_users ? "✅" : "❌"}`);
  console.log(
    `   can_post_products: ${user.can_post_products ? "✅" : "❌"}\n`
  );

  if (!user.can_post_products) {
    console.error(
      "⚠️  PROBLÈME DÉTECTÉ: L'utilisateur n'a PAS la permission can_post_products!"
    );
    console.error(
      "\n💡 Solution: Mets à jour le rôle dans la base de données:"
    );
    console.error(
      `   UPDATE roles SET can_post_products = true WHERE name = '${user.role}';`
    );
    process.exit(1);
  } else {
    console.log("✅ L'utilisateur a la permission can_post_products.");
    console.log(
      "   Le problème ne vient pas des permissions de la base de données."
    );
  }

  process.exit(0);
} catch (error) {
  console.error("❌ Erreur lors de la requête à la base de données:");
  console.error(error.message);
  console.error(
    "\n💡 Suggestion: Vérifie que Database_URL dans .env est correct et que la DB est accessible."
  );
  process.exit(1);
}
