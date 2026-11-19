import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4006),
  
  MYSQL_HOST: z.string().default("localhost"),
  MYSQL_PORT: z.coerce.number().default(3308),
  MYSQL_USER: z.string().default("sonora_together_user"),
  MYSQL_PASSWORD: z.string().default("sonora_service_password_secure"),
  MYSQL_DATABASE: z.string().default("sonora_together_db"),

  REDIS_HOST: z.string().default("localhost"),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional().default(""),

  JWT_ACCESS_SECRET: z.string().default("sonora_super_secure_access_secret_change_in_production_32b_min"),
  PUBLIC_WEB_URL: z.string().default("http://localhost:3080"),
});

export const config = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.TOGETHER_SVC_PORT || process.env.PORT || 4006,
  
  MYSQL_HOST: process.env.MYSQL_HOST || "localhost",
  MYSQL_PORT: process.env.MYSQL_PORT || (process.env.DOCKER_CONTAINER ? 3306 : 3308),
  MYSQL_USER: process.env.MYSQL_USER_TOGETHER || "sonora_together_user",
  MYSQL_PASSWORD: process.env.MYSQL_USERS_PASSWORD || "sonora_service_password_secure",
  MYSQL_DATABASE: process.env.MYSQL_DATABASE_TOGETHER || "sonora_together_db",

  REDIS_HOST: process.env.REDIS_HOST || "localhost",
  REDIS_PORT: process.env.REDIS_PORT || 6379,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "sonora_super_secure_access_secret_change_in_production_32b_min",
  PUBLIC_WEB_URL: process.env.PUBLIC_WEB_URL || "http://localhost:3080",
});

