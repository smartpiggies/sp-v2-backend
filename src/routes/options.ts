import { FastifyInstance } from "fastify";
import Database from "better-sqlite3";

export function registerOptionRoutes(app: FastifyInstance, db: Database.Database) {
  // List options with filters
  app.get("/options", async (req) => {
    const q = req.query as Record<string, string>;
    const page = parseInt(q.page || "1", 10);
    const limit = Math.min(parseInt(q.limit || "50", 10), 200);
    const offset = (page - 1) * limit;

    let where = "WHERE 1=1";
    const params: any[] = [];

    if (q.chain_id) {
      where += " AND chain_id = ?";
      params.push(parseInt(q.chain_id, 10));
    }
    if (q.type) {
      where += " AND option_type = ?";
      params.push(q.type.toLowerCase());
    }
    if (q.status === "active") where += " AND is_active = 1 AND is_settled = 0";
    if (q.status === "settled") where += " AND is_settled = 1";
    if (q.underlying) {
      where += " AND underlying = ?";
      params.push(q.underlying.toUpperCase());
    }

    const rows = db.prepare(`SELECT * FROM options ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
    const total = db.prepare(`SELECT COUNT(*) as count FROM options ${where}`).all(...params)[0] as any;

    return { data: rows, total: total.count, page, limit };
  });

  // Single option
  app.get("/options/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const row = db.prepare("SELECT * FROM options WHERE id = ?").get(id);
    if (!row) return reply.code(404).send({ error: "Option not found" });
    return { data: row };
  });

  // Options by chain
  app.get("/options/chain/:chainId", async (req) => {
    const { chainId } = req.params as { chainId: string };
    const rows = db.prepare("SELECT * FROM options WHERE chain_id = ? ORDER BY created_at DESC").all(parseInt(chainId, 10));
    return { data: rows };
  });

  // Options by address
  app.get("/options/address/:address", async (req) => {
    const { address } = req.params as { address: string };
    const addr = address.toLowerCase();
    const rows = db.prepare(
      "SELECT * FROM options WHERE LOWER(writer) = ? OR LOWER(holder) = ? ORDER BY created_at DESC"
    ).all(addr, addr);
    return { data: rows };
  });
}
