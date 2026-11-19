import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config/index.js";
import streamingRoutes from "./routes/streamingRoutes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Health Check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    service: "streaming-service",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/streaming", streamingRoutes);
app.use("/", streamingRoutes);

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error("[Streaming Service Unhandled Error]", err);
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred.",
    },
  });
});

app.listen(config.PORT, () => {
  console.log(`[SONORA Streaming Service] Listening on port ${config.PORT} [${config.NODE_ENV}]`);
});

