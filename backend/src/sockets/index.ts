import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";

let io: SocketIOServer | null = null;

export function initializeSocketIO(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*", // Or specific ENV.CORS_ORIGIN
      methods: ["GET", "POST"],
    },
  });

  // Optional socket authentication middleware
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, ENV.JWT_SECRET) as { id: string; role: string };
        socket.data.user = decoded;
      } catch {
        // Non-fatal: Allow guest read-only map sockets
      }
    }
    next();
  });

  io.on("connection", (socket: Socket) => {
    // Join role-specific broadcast room if authenticated
    const role = socket.data.user?.role;
    if (role) {
      socket.join(`role:${role}`);
    }

    socket.on("join:incident", (incidentId: string) => {
      socket.join(`incident:${incidentId}`);
    });

    socket.on("disconnect", () => {
      // Clean disconnect
    });
  });

  return io;
}

export function broadcastSocketEvent(event: string, payload: unknown): void {
  if (io) {
    io.emit(event, payload);
  }
}
