import amqplib, { Channel, ChannelModel, ConsumeMessage } from "amqplib";
import { SONORA_EXCHANGE, DomainEvent, UserRegisteredEventData, ArtistClaimedEventData } from "@sonora/contracts";
import { config } from "../config/index.js";
import { userProfileRepository } from "../repositories/userProfileRepository.js";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

export async function initRabbitMQConsumer(): Promise<void> {
  try {
    connection = await amqplib.connect(config.RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertExchange(SONORA_EXCHANGE, "topic", { durable: true });
    const q = await channel.assertQueue("user_service_queue", { durable: true });

    await channel.bindQueue(q.queue, SONORA_EXCHANGE, "user.registered");
    await channel.bindQueue(q.queue, SONORA_EXCHANGE, "artist.claimed");

    channel.consume(q.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const event: DomainEvent = JSON.parse(msg.content.toString());
        console.log(`[User Service Event Received] ${event.eventType}`, event.eventId);

        if (event.eventType === "user.registered") {
          const data = event.data as UserRegisteredEventData;
          await userProfileRepository.createProfile({
            id: data.userId,
            username: data.username,
            displayName: data.displayName,
          });
        } else if (event.eventType === "artist.claimed") {
          const data = event.data as ArtistClaimedEventData;
          await userProfileRepository.setArtistStatus(data.userId, true);
        }

        channel?.ack(msg);
      } catch (procErr) {
        console.error("[User Service] Event processing failed:", procErr);
        channel?.nack(msg, false, false); // Route to DLQ or drop
      }
    });

    console.log("[User Service] RabbitMQ consumer active on queue:", q.queue);
  } catch (err) {
    console.warn("[User Service] RabbitMQ consumer could not connect (broker offline):", (err as Error).message);
  }
}

