import amqplib, { Channel, ChannelModel } from "amqplib";
import { v4 as uuidv4 } from "uuid";
import { SONORA_EXCHANGE, DomainEvent } from "@sonora/contracts";
import { config } from "../config/index.js";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

export async function initRabbitMQ(): Promise<void> {
  try {
    const conn = await amqplib.connect(config.RABBITMQ_URL);
    connection = conn;
    const ch = await conn.createChannel();
    channel = ch;
    await ch.assertExchange(SONORA_EXCHANGE, "topic", { durable: true });
    console.log("[Auth Service] Connected to RabbitMQ exchange:", SONORA_EXCHANGE);
  } catch (err) {
    console.warn("[Auth Service] RabbitMQ not reachable yet, asynchronous events will be queued or skipped:", (err as Error).message);
  }
}

export async function publishEvent<T>(routingKey: string, data: T): Promise<void> {
  const event: DomainEvent<T> = {
    eventId: uuidv4(),
    eventType: routingKey,
    timestamp: new Date().toISOString(),
    producer: "auth-service",
    data,
  };

  if (!channel) {
    console.log(`[Auth Event Simulated (RabbitMQ Offline)] ${routingKey}:`, JSON.stringify(data));
    return;
  }

  try {
    channel.publish(
      SONORA_EXCHANGE,
      routingKey,
      Buffer.from(JSON.stringify(event)),
      { persistent: true, contentType: "application/json" }
    );
  } catch (err) {
    console.error(`[Auth Service] Failed to publish event ${routingKey}:`, err);
  }
}
