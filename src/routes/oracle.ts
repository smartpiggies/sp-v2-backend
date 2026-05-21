import { FastifyInstance } from "fastify";
import Database from "better-sqlite3";

export function registerOracleRoutes(app: FastifyInstance, db: Database.Database) {
  app.get("/oracle/requests", async (req) => {
    const q = req.query as Record<string, string>;
    const limit = Math.min(parseInt(q.limit || "50", 10), 200);

    const rows = db.prepare(`
      SELECT * FROM events
      WHERE event_name IN ('PriceRequested', 'PriceFulfilled')
      ORDER BY timestamp DESC
      LIMIT ?
    `).all(limit);

    return { data: rows };
  });
}
