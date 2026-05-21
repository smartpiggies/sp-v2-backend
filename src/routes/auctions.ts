import { FastifyInstance } from "fastify";
import Database from "better-sqlite3";

export function registerAuctionRoutes(app: FastifyInstance, db: Database.Database) {
  app.get("/auctions", async (req) => {
    const q = req.query as Record<string, string>;
    const page = parseInt(q.page || "1", 10);
    const limit = Math.min(parseInt(q.limit || "50", 10), 200);
    const offset = (page - 1) * limit;

    let where = "WHERE a.is_active = 1";
    const params: any[] = [];

    if (q.chain_id) {
      where += " AND a.chain_id = ?";
      params.push(parseInt(q.chain_id, 10));
    }

    const rows = db.prepare(`
      SELECT a.*, o.underlying, o.strike_price, o.option_type, o.expiry
      FROM auctions a
      JOIN options o ON a.option_id = o.id
      ${where}
      ORDER BY a.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    return { data: rows };
  });

  app.get("/auctions/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const row = db.prepare(`
      SELECT a.*, o.underlying, o.strike_price, o.option_type, o.expiry, o.writer, o.holder
      FROM auctions a
      JOIN options o ON a.option_id = o.id
      WHERE a.id = ?
    `).get(id);
    if (!row) return reply.code(404).send({ error: "Auction not found" });
    return { data: row };
  });
}
