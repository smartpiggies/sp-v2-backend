import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { Server as SocketServer } from "socket.io";
import { initDb } from "./db";
import { registerOptionRoutes } from "./routes/options";
import { registerAuctionRoutes } from "./routes/auctions";
import { registerStatsRoutes } from "./routes/stats";
import { registerOracleRoutes } from "./routes/oracle";
import { setupSocket } from "./socket";
import { startChainWatchers } from "./chains";
import { logger } from "./lib/logger";

const PORT = parseInt(process.env.PORT || "4000", 10);

async function main() {
  // Initialize database
  const db = initDb(process.env.DATABASE_PATH || "./data/smartpiggies.db");
  logger.info("Database initialized");

  // Create Fastify server
  const app = Fastify({ logger: false });

  // CORS
  await app.register(cors, { origin: true });

  // Create HTTP server for Socket.IO
  const httpServer = app.server;
  const io = new SocketServer(httpServer, {
    cors: { origin: true, methods: ["GET", "POST"] },
  });
  setupSocket(io);
  logger.info("Socket.IO initialized");

  // Register routes
  registerOptionRoutes(app, db);
  registerAuctionRoutes(app, db);
  registerStatsRoutes(app, db);
  registerOracleRoutes(app, db);
  logger.info("Routes registered");

  // Start chain watchers
  try {
    await startChainWatchers(db, io);
    logger.info("Chain watchers started");
  } catch (err) {
    logger.error(err, "Failed to start chain watchers (will continue without indexing)");
  }

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down...`);
    io.close();
    await app.close();
    db.close();
    process.exit(0);
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Start
  await app.listen({ port: PORT, host: "0.0.0.0" });
  logger.info(`Server running on port ${PORT}`);
}

main().catch((err) => {
  logger.error(err, "Fatal error");
  process.exit(1);
});
