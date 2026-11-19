import { Redis } from "ioredis";
import { config } from "../config/index.js";
import { PlaybackSyncState, RoomParticipant } from "@sonora/contracts";

let redisClient: Redis | null = null;
const memoryStore = new Map<string, string>();

export function initRedis(): Redis {
  const client = new Redis({
    host: config.REDIS_HOST,
    port: config.REDIS_PORT,
    password: config.REDIS_PASSWORD || undefined,
    lazyConnect: true,
    maxRetriesPerRequest: 1,
  });

  client.on("connect", () => {
    console.log("[Together Service] Connected to Redis ephemeral state store");
    redisClient = client;
  });

  client.on("error", (err) => {
    console.warn("[Together Service] Redis offline, using in-memory store fallback:", err.message);
  });

  client.connect().catch(() => {});
  return client;
}

export async function setRoomState(roomId: string, state: PlaybackSyncState): Promise<void> {
  const key = `together:room:${roomId}:playback`;
  const val = JSON.stringify(state);
  if (redisClient && redisClient.status === "ready") {
    await redisClient.set(key, val, "EX", 86400);
  } else {
    memoryStore.set(key, val);
  }
}

export async function getRoomState(roomId: string): Promise<PlaybackSyncState | null> {
  const key = `together:room:${roomId}:playback`;
  let val: string | null = null;
  if (redisClient && redisClient.status === "ready") {
    val = await redisClient.get(key);
  } else {
    val = memoryStore.get(key) || null;
  }
  return val ? JSON.parse(val) : null;
}

export async function saveParticipantPresence(roomId: string, participant: RoomParticipant): Promise<void> {
  const key = `together:room:${roomId}:members:${participant.userId}`;
  const val = JSON.stringify(participant);
  if (redisClient && redisClient.status === "ready") {
    await redisClient.set(key, val, "EX", 300); // 5 min TTL
  } else {
    memoryStore.set(key, val);
  }
}

export async function removeParticipantPresence(roomId: string, userId: string): Promise<void> {
  const key = `together:room:${roomId}:members:${userId}`;
  if (redisClient && redisClient.status === "ready") {
    await redisClient.del(key);
  } else {
    memoryStore.delete(key);
  }
}

