import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4008),
  
  MYSQL_HOST: z.string().default("localhost"),
  MYSQL_PORT: z.coerce.number().default(3308),
  MYSQL_USER: z.string().default("sonora_artist_user"),
  MYSQL_PASSWORD: z.string().default("sonora_service_password_secure"),
  MYSQL_DATABASE: z.string().default("sonora_artist_db"),

  RABBITMQ_URL: z.string().default("amqp://sonora_broker:sonora_broker_secret@localhost:5672"),
});

export const config = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.ARTIST_SVC_PORT || process.env.PORT || 4008,
  
  MYSQL_HOST: process.env.MYSQL_HOST || "localhost",
  MYSQL_PORT: process.env.MYSQL_PORT || (process.env.DOCKER_CONTAINER ? 3306 : 3308),
  MYSQL_USER: process.env.MYSQL_USER_ARTIST || "sonora_artist_user",
  MYSQL_PASSWORD: process.env.MYSQL_USERS_PASSWORD || "sonora_service_password_secure",
  MYSQL_DATABASE: process.env.MYSQL_DATABASE_ARTIST || "sonora_artist_db",

  RABBITMQ_URL: process.env.RABBITMQ_URL || `amqp://${process.env.RABBITMQ_DEFAULT_USER || "sonora_broker"}:${process.env.RABBITMQ_DEFAULT_PASS || "sonora_broker_secret"}@${process.env.RABBITMQ_HOST || "localhost"}:${process.env.RABBITMQ_PORT || 5672}`,
});

