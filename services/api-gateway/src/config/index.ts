import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(8080),
  JWT_ACCESS_SECRET: z.string().min(16),
  PUBLIC_WEB_URL: z.string().default("http://localhost:3080"),
  
  // Upstream service URLs
  AUTH_SVC_URL: z.string().default("http://auth-service:4001"),
  USER_SVC_URL: z.string().default("http://user-service:4002"),
  MUSIC_SVC_URL: z.string().default("http://music-service:4003"),
  PLAYLIST_SVC_URL: z.string().default("http://playlist-service:4004"),
  STREAMING_SVC_URL: z.string().default("http://streaming-service:4005"),
  TOGETHER_SVC_URL: z.string().default("http://together-service:4006"),
  SOCIAL_SVC_URL: z.string().default("http://social-service:4007"),
  ARTIST_SVC_URL: z.string().default("http://artist-service:4008"),
});

export const config = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.API_GATEWAY_PORT || process.env.PORT || 8080,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "sonora_super_secure_access_secret_change_in_production_32b_min",
  PUBLIC_WEB_URL: process.env.PUBLIC_WEB_URL || "http://localhost:3080",
  
  AUTH_SVC_URL: process.env.AUTH_SVC_URL || `http://${process.env.AUTH_SVC_HOST || "auth-service"}:${process.env.AUTH_SVC_PORT || 4001}`,
  USER_SVC_URL: process.env.USER_SVC_URL || `http://${process.env.USER_SVC_HOST || "user-service"}:${process.env.USER_SVC_PORT || 4002}`,
  MUSIC_SVC_URL: process.env.MUSIC_SVC_URL || `http://${process.env.MUSIC_SVC_HOST || "music-service"}:${process.env.MUSIC_SVC_PORT || 4003}`,
  PLAYLIST_SVC_URL: process.env.PLAYLIST_SVC_URL || `http://${process.env.PLAYLIST_SVC_HOST || "playlist-service"}:${process.env.PLAYLIST_SVC_PORT || 4004}`,
  STREAMING_SVC_URL: process.env.STREAMING_SVC_URL || `http://${process.env.STREAMING_SVC_HOST || "streaming-service"}:${process.env.STREAMING_SVC_PORT || 4005}`,
  TOGETHER_SVC_URL: process.env.TOGETHER_SVC_URL || `http://${process.env.TOGETHER_SVC_HOST || "together-service"}:${process.env.TOGETHER_SVC_PORT || 4006}`,
  SOCIAL_SVC_URL: process.env.SOCIAL_SVC_URL || `http://${process.env.SOCIAL_SVC_HOST || "social-service"}:${process.env.SOCIAL_SVC_PORT || 4007}`,
  ARTIST_SVC_URL: process.env.ARTIST_SVC_URL || `http://${process.env.ARTIST_SVC_HOST || "artist-service"}:${process.env.ARTIST_SVC_PORT || 4008}`,
});

