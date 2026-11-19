import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config/index.js";
import { checkDatabaseHealth } from "./database/index.js";
import { runMigrations } from "./database/migrate.js";
import socialRoutes from "./routes/socialRoutes.js";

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
    service: "social-service",
    database: isDbHealthy ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/social", socialRoutes);
app.use("/", socialRoutes);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("[Social Service Unhandled Error]", err);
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
    console.log("[Social Service] Running schema migrations...");
    try {
      await runMigrations();
    } catch (migErr) {
      console.warn("[Social Service] Migrations skipped or failed (DB may still be starting):", (migErr as Error).message);
    }

    app.listen(config.PORT, () => {
      console.log(`[SONORA Social Service] Listening on port ${config.PORT} [${config.NODE_ENV}]`);
    });
  } catch (err) {
    console.error("[Social Service Fatal]", err);
    process.exit(1);
  }
}

startServer();

