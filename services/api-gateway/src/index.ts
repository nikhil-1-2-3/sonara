import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import { createProxyMiddleware } from "http-proxy-middleware";
import { config } from "./config/index.js";
import { correlationMiddleware } from "./middleware/correlation.js";
import { optionalAuthMiddleware } from "./middleware/auth.js";

const app = express();

app.set("trust proxy", 1);

// Security Headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS Configuration
app.use(cors({
  origin: [config.PUBLIC_WEB_URL, "http://localhost:3000", "http://localhost:3080", "http://localhost:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id", "Cache-Control"]
}));

app.use(cookieParser());
app.use(correlationMiddleware);
app.use(optionalAuthMiddleware);

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300, // 300 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests. Please slow down."
    }
  }
});
app.use(globalLimiter);

// Health Endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    service: "api-gateway",
    timestamp: new Date().toISOString()
  });
});

// Proxy route helper
const createServiceProxy = (target: string, pathRewritePattern: RegExp, replacement: string) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: (path) => path.replace(pathRewritePattern, replacement),
    on: {
      error: (err, _req, res) => {
        console.error(`[Gateway Proxy Error] Target: ${target}`, err);
        const clientRes = res as Response;
        if (!clientRes.headersSent) {
          clientRes.status(503).json({
            success: false,
            error: {
              code: "SERVICE_UNAVAILABLE",
              message: "Target service is temporarily unreachable."
            }
          });
        }
      }
    }
  });
};

// Route Registrations to Downstream Microservices
app.use("/api/v1/auth", createServiceProxy(config.AUTH_SVC_URL, /^\/api\/v1\/auth/, "/api/v1/auth"));
app.use("/api/v1/users", createServiceProxy(config.USER_SVC_URL, /^\/api\/v1\/users/, "/api/v1/users"));
app.use("/api/v1/music", createServiceProxy(config.MUSIC_SVC_URL, /^\/api\/v1\/music/, "/api/v1/music"));
app.use("/api/v1/playlists", createServiceProxy(config.PLAYLIST_SVC_URL, /^\/api\/v1\/playlists/, "/api/v1/playlists"));
app.use("/api/v1/streaming", createServiceProxy(config.STREAMING_SVC_URL, /^\/api\/v1\/streaming/, "/api/v1/streaming"));
app.use("/api/v1/together", createServiceProxy(config.TOGETHER_SVC_URL, /^\/api\/v1\/together/, "/api/v1/together"));
app.use("/api/v1/social", createServiceProxy(config.SOCIAL_SVC_URL, /^\/api\/v1\/social/, "/api/v1/social"));
app.use("/api/v1/artists", createServiceProxy(config.ARTIST_SVC_URL, /^\/api\/v1\/artists/, "/api/v1/artists"));

// 404 Handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "The requested API endpoint does not exist."
    }
  });
});

app.listen(config.PORT, () => {
  console.log(`[SONORA Gateway] Ingress server active on port ${config.PORT} [${config.NODE_ENV}]`);
});
