import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4001),
  
  // Database Configuration
  MYSQL_HOST: z.string().default("localhost"),
  MYSQL_PORT: z.coerce.number().default(3308),
  MYSQL_USER: z.string().default("sonora_auth_user"),
  MYSQL_PASSWORD: z.string().default("sonora_service_password_secure"),
  MYSQL_DATABASE: z.string().default("sonora_auth_db"),

  // JWT Configuration
  JWT_ACCESS_SECRET: z.string().min(16).default("sonora_super_secure_access_secret_change_in_production_32b_min"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_SECRET: z.string().min(16).default("sonora_super_secure_refresh_secret_change_in_production_32b_min"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  COOKIE_SECRET: z.string().default("sonora_cookie_signing_secret_at_least_32_characters_long"),

  // RabbitMQ
  RABBITMQ_URL: z.string().default("amqp://sonora_broker:sonora_broker_secret@localhost:5672"),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  GOOGLE_CALLBACK_URL: z.string().default("http://localhost:8080/api/v1/auth/google/callback"),
  PUBLIC_WEB_URL: z.string().default("http://localhost:3080"),
});

export const config = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.AUTH_SVC_PORT || process.env.PORT || 4001,
  
  MYSQL_HOST: process.env.MYSQL_HOST || "localhost",
  MYSQL_PORT: process.env.MYSQL_PORT || (process.env.DOCKER_CONTAINER ? 3306 : 3308),
  MYSQL_USER: process.env.MYSQL_USER_AUTH || "sonora_auth_user",
  MYSQL_PASSWORD: process.env.MYSQL_USERS_PASSWORD || "sonora_service_password_secure",
  MYSQL_DATABASE: process.env.MYSQL_DATABASE_AUTH || "sonora_auth_db",

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN,
  COOKIE_SECRET: process.env.COOKIE_SECRET,

  RABBITMQ_URL: process.env.RABBITMQ_URL || `amqp://${process.env.RABBITMQ_DEFAULT_USER || "sonora_broker"}:${process.env.RABBITMQ_DEFAULT_PASS || "sonora_broker_secret"}@${process.env.RABBITMQ_HOST || "localhost"}:${process.env.RABBITMQ_PORT || 5672}`,

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL,
  PUBLIC_WEB_URL: process.env.PUBLIC_WEB_URL,
});

