import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations(): Promise<void> {
  const migrationsDir = path.resolve(__dirname, "../../migrations");
  
  if (!fs.existsSync(migrationsDir)) {
    console.warn(`[Auth Service] Migrations directory not found at: ${migrationsDir}`);
    return;
  }

  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith(".sql")).sort();

  const connection = await pool.getConnection();

  try {
    // Ensure migrations ledger table exists
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [rows] = await connection.query("SELECT version FROM schema_migrations") as [Array<{ version: string }>, unknown];
    const appliedVersions = new Set(rows.map(r => r.version));

    for (const file of files) {
      if (!appliedVersions.has(file)) {
        console.log(`[Auth Service] Applying migration: ${file}...`);
        const filePath = path.join(migrationsDir, file);
        const sql = fs.readFileSync(filePath, "utf-8");

        await connection.beginTransaction();
        try {
          // Split by statement if needed or execute multiple statements
          const statements = sql
            .split(/;\s*$/m)
            .map(s => s.trim())
            .filter(s => s.length > 0);

          for (const stmt of statements) {
            await connection.query(stmt);
          }

          await connection.query("INSERT INTO schema_migrations (version) VALUES (?)", [file]);
          await connection.commit();
          console.log(`[Auth Service] Migration applied successfully: ${file}`);
        } catch (migrationErr) {
          await connection.rollback();
          console.error(`[Auth Service] Migration failed for ${file}:`, migrationErr);
          throw migrationErr;
        }
      }
    }
  } finally {
    connection.release();
  }
}

