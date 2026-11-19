import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4005),
  MUSIC_SVC_URL: z.string().default("http://localhost:4003"),
  STREAMING_KEY_SECRET: z.string().default("sonora_streaming_token_sign_key_32_bytes_min"),
});

export const config = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.STREAMING_SVC_PORT || process.env.PORT || 4005,
  MUSIC_SVC_URL: process.env.MUSIC_SVC_URL || `http://${process.env.MUSIC_SVC_HOST || "music-service"}:${process.env.MUSIC_SVC_PORT || 4003}`,
  STREAMING_KEY_SECRET: process.env.STREAMING_KEY_SECRET || "sonora_streaming_token_sign_key_32_bytes_min",
});

