import "dotenv/config";
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from "fastify";
import { Server as SocketServer } from "socket.io";
import { initDb } from "./db";
import { registerOptionRoutes } from "./routes/options";
import { registerAuctionRoutes } from "./routes/auctions";
import { registerStatsRoutes } from "./routes/stats";
import { registerOracleRoutes } from "./routes/oracle";
import { setupSocket } from "./socket";
import { startChainWatchers } from "./chains";
import { logger } from "./lib/logger";
import { config } from "./config";

const PORT = config.PORT;

function parseOriginList(value: string): string[] {
  return value.split(",").map((origin) => origin.trim()).filter(Boolean);
}

function configureCors(app: FastifyInstance, allowedOrigins: string[]) {
  app.addHook("onRequest", async (request: FastifyRequest, reply: FastifyReply) => {
    const origin = request.headers.origin;

    if (origin && allowedOrigins.includes(origin)) {
      reply.header("Access-Control-Allow-Origin", origin);
      reply.header("Vary", "Origin");
      reply.header("Access-Control-Allow-Credentials", "true");
      reply.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
      reply.header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    }

    if (request.method === "OPTIONS") {
      return reply.code(204).send();
    }
  });
}

async function main() {
  if (config.WRITES_ENABLED || config.SETTLEMENT_ENABLED || config.ORACLE_FULFILLMENT_ENABLED) {
    throw new Error("Write, settlement, and oracle fulfillment modes are disabled in this read-only backend");
  }

  // Initialize database
  const db = initDb(config.DATABASE_PATH);
  logger.info("Database initialized");

  // Create Fastify server
  const app = Fastify({ logger: false });

  const corsOrigins = parseOriginList(config.CORS_ORIGINS);
  const socketOrigins = parseOriginList(config.SOCKET_ORIGINS);
  configureCors(app, corsOrigins);

  app.addHook("onRequest", async (request, reply) => {
    const isSocketTransport = request.url.startsWith("/socket.io/");
    if (config.READ_ONLY_MODE && !isSocketTransport && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      return reply.code(403).send({ error: "Backend is running in read-only mode" });
    }
  });

  // Create HTTP server for Socket.IO
  const httpServer = app.server;
  const io = new SocketServer(httpServer, {
    cors: { origin: socketOrigins, methods: ["GET", "POST"] },
  });
  setupSocket(io);
  logger.info("Socket.IO initialized");

  // Register routes
  registerOptionRoutes(app, db);
  registerAuctionRoutes(app, db);
  registerStatsRoutes(app, db);
  registerOracleRoutes(app, db);
  logger.info("Routes registered");

  // Start HTTP server before the historical indexer. The Arbitrum V1 deployment
  // is near chain genesis, so a catch-up scan can take a long time; health/API
  // routes must still come up immediately for Docker and Traefik.
  await app.listen({ port: PORT, host: "0.0.0.0" });
  logger.info(`Server running on port ${PORT}`);

  startChainWatchers(io)
    .then(() => logger.info("Chain watchers started"))
    .catch((err) => logger.error(err, "Failed to start chain watchers (will continue without indexing)"));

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

}

main().catch((err) => {
  logger.error(err, "Fatal error");
  process.exit(1);
});
