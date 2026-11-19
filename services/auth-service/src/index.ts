import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { config } from "./config/index.js";
import { checkDatabaseHealth } from "./database/index.js";
import { runMigrations } from "./database/migrate.js";
import { initRabbitMQ } from "./events/publisher.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser(config.COOKIE_SECRET));
app.use(express.json());

// Health Check
app.get("/health", async (_req: Request, res: Response) => {
  const isDbHealthy = await checkDatabaseHealth();
  const status = isDbHealthy ? 200 : 503;
  res.status(status).json({
    status: isDbHealthy ? "healthy" : "degraded",
    service: "auth-service",
    database: isDbHealthy ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use("/api/v1/auth", authRoutes);
app.use("/", authRoutes);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("[Auth Service Unhandled Error]", err);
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
    console.log("[Auth Service] Initializing message broker...");
    await initRabbitMQ();

    console.log("[Auth Service] Running schema migrations...");
    try {
      await runMigrations();
    } catch (migErr) {
      console.warn("[Auth Service] Migrations skipped or failed (DB may still be starting):", (migErr as Error).message);
    }

    app.listen(config.PORT, () => {
      console.log(`[SONORA Auth Service] Listening on port ${config.PORT} [${config.NODE_ENV}]`);
    });
  } catch (err) {
    console.error("[Auth Service Fatal]", err);
    process.exit(1);
  }
}

startServer();

