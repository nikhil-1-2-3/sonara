import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config/index.js";
import { checkDatabaseHealth } from "./database/index.js";
import { runMigrations } from "./database/migrate.js";
import { initRabbitMQ } from "./events/publisher.js";
import artistRoutes from "./routes/artistRoutes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Health Check
app.get("/health", async (_req: Request, res: Response) => {
  const isDbHealthy = await checkDatabaseHealth();
  const status = isDbHealthy ? 200 : 503;
  res.status(status).json({
    status: isDbHealthy ? "healthy" : "degraded",
    service: "artist-service",
    database: isDbHealthy ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/artists", artistRoutes);
app.use("/", artistRoutes);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("[Artist Service Unhandled Error]", err);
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
    console.log("[Artist Service] Connecting to message broker...");
    await initRabbitMQ();

    console.log("[Artist Service] Running schema migrations...");
    try {
      await runMigrations();
    } catch (migErr) {
      console.warn("[Artist Service] Migrations skipped or failed (DB may still be starting):", (migErr as Error).message);
    }

    app.listen(config.PORT, () => {
      console.log(`[SONORA Artist Service] Listening on port ${config.PORT} [${config.NODE_ENV}]`);
    });
  } catch (err) {
    console.error("[Artist Service Fatal]", err);
    process.exit(1);
  }
}

startServer();

