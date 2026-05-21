import { Server as SocketServer, Socket } from "socket.io";
import { logger } from "../lib/logger";

export function setupSocket(io: SocketServer) {
  io.on("connection", (socket: Socket) => {
    logger.debug({ id: socket.id }, "Client connected");

    // Join chain-specific rooms
    socket.on("join:chain", (chainId: number) => {
      socket.join(`chain:${chainId}`);
      logger.debug({ id: socket.id, chainId }, "Joined chain room");
    });

    socket.on("leave:chain", (chainId: number) => {
      socket.leave(`chain:${chainId}`);
    });

    socket.on("disconnect", () => {
      logger.debug({ id: socket.id }, "Client disconnected");
    });
  });
}

// Helper emitters (called from indexer/watcher)
export function emitOptionCreated(io: SocketServer, data: any) {
  io.to(`chain:${data.chain_id}`).emit("option:created", data);
  io.emit("option:created", data);
}

export function emitAuctionStarted(io: SocketServer, data: any) {
  io.to(`chain:${data.chain_id}`).emit("auction:started", data);
  io.emit("auction:started", data);
}

export function emitBidPlaced(io: SocketServer, data: any) {
  io.to(`chain:${data.chain_id}`).emit("auction:bid", data);
  io.emit("auction:bid", data);
}

export function emitAuctionEnded(io: SocketServer, data: any) {
  io.to(`chain:${data.chain_id}`).emit("auction:ended", data);
  io.emit("auction:ended", data);
}

export function emitSettled(io: SocketServer, data: any) {
  io.to(`chain:${data.chain_id}`).emit("option:settled", data);
  io.emit("option:settled", data);
}

export function emitPriceUpdate(io: SocketServer, data: any) {
  io.to(`chain:${data.chain_id}`).emit("price:update", data);
  io.emit("price:update", data);
}
