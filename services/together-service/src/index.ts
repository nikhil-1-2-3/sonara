import http from "http";
import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { Server as SocketIOServer } from "socket.io";
import { config } from "./config/index.js";
import { checkDatabaseHealth } from "./database/index.js";
import { runMigrations } from "./database/migrate.js";
import { initRedis } from "./redis/index.js";
import { registerSocketSyncEngine } from "./sockets/syncEngine.js";
import roomRoutes from "./routes/roomRoutes.js";

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Initialize Socket.IO
const io = new SocketIOServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
  pingInterval: 10000,
  pingTimeout: 5000,
});

// Health Check
app.get("/health", async (_req: Request, res: Response) => {
  const isDbHealthy = await checkDatabaseHealth();
  const status = isDbHealthy ? 200 : 503;
  res.status(status).json({
    status: isDbHealthy ? "healthy" : "degraded",
    service: "together-service",
    database: isDbHealthy ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/together", roomRoutes);
app.use("/", roomRoutes);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("[Together Service Unhandled Error]", err);
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred.",
    },
  });
});

async function startServer() {
  try {
    console.log("[Together Service] Initializing Redis ephemeral store...");
    initRedis();

    console.log("[Together Service] Initializing Socket.IO real-time sync engine...");
    registerSocketSyncEngine(io);

    console.log("[Together Service] Running schema migrations...");
    try {
      await runMigrations();
    } catch (migErr) {
      console.warn("[Together Service] Migrations skipped or failed (DB may still be starting):", (migErr as Error).message);
    }

    server.listen(config.PORT, () => {
      console.log(`[SONORA Together Service] Listening on port ${config.PORT} [${config.NODE_ENV}]`);
    });
  } catch (err) {
    console.error("[Together Service Fatal]", err);
    process.exit(1);
  }
}

startServer();

