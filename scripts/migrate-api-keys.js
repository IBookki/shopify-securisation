// Script pour exécuter la migration de la table api_keys
// Usage: node scripts/migrate-api-keys.js

import "dotenv/config";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import pg from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const { Pool } = pg;

async function runMigration() {
  console.log("Exécution de la migration api_keys...\n");

  const pool = new Pool({
    connectionString: process.env.Database_URL,
  });

  try {
    // Lire le fichier SQL
    const migrationPath = join(
      __dirname,
      "../migrations/create_api_keys_table.sql"
    );
    const sql = readFileSync(migrationPath, "utf8");

    await pool.query(sql);

    console.log("Migration réussie! La table api_keys a été créée.\n");

    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'api_keys'
      ORDER BY ordinal_position;
    `);

    console.log("Structure de la table api_keys:");
    result.rows.forEach((row) => {
      console.log(
        `  ${row.column_name} - ${row.data_type} (nullable: ${row.is_nullable})`
      );
    });
    console.log();
  } catch (error) {
    console.error("Erreur lors de la migration:");
    console.error(error.message);

    if (error.code === "42P07") {
      console.log("\nLa table existe déjà. Migration ignorée.");
    } else {
      console.error("\nStack trace:");
      console.error(error);
      process.exit(1);
    }
  } finally {
    await pool.end();
  }
}

runMigration();
