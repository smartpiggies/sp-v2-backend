import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { dirname } from "path";
import { schema } from "./schema";
import { migrations } from "./migrations";
import { logger } from "../lib/logger";

export function initDb(dbPath: string): Database.Database {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);

  // Enable WAL mode for better concurrent read performance
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  // Run schema
  db.exec(schema);
  logger.info("Schema applied");

  // Run migrations
  for (const migration of migrations) {
    try {
      db.exec(migration);
    } catch (err: any) {
      // Ignore "already exists" errors
      if (!err.message?.includes("already exists")) {
        logger.error(err, "Migration failed");
      }
    }
  }
  logger.info("Migrations complete");

  return db;
}
