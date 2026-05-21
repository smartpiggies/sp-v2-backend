import { FastifyInstance } from "fastify";
import Database from "better-sqlite3";

export function registerStatsRoutes(app: FastifyInstance, db: Database.Database) {
  app.get("/stats", async () => {
    const totalOptions = (db.prepare("SELECT COUNT(*) as c FROM options").get() as any).c;
    const activeOptions = (db.prepare("SELECT COUNT(*) as c FROM options WHERE is_active = 1 AND is_settled = 0").get() as any).c;
    const activeAuctions = (db.prepare("SELECT COUNT(*) as c FROM auctions WHERE is_active = 1").get() as any).c;
    const totalSettled = (db.prepare("SELECT COUNT(*) as c FROM options WHERE is_settled = 1").get() as any).c;

    const byChain = db.prepare(`
      SELECT chain_id, COUNT(*) as count
      FROM options
      GROUP BY chain_id
    `).all();

    return {
      totalOptions,
      activeOptions,
      activeAuctions,
      totalSettled,
      byChain,
    };
  });

  app.get("/chains", async () => {
    const syncStates = db.prepare("SELECT * FROM sync_state").all();
    return { data: syncStates };
  });

  app.get("/health", async () => {
    try {
      db.prepare("SELECT 1").get();
      return { status: "ok", timestamp: Date.now() };
    } catch {
      return { status: "error", timestamp: Date.now() };
    }
  });
}
