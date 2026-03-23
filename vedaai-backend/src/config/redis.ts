import Redis from "ioredis";

let redisClient: Redis | null = null;

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

export function getRedisClient(): Redis {
  if (redisClient) return redisClient;

  redisClient = new Redis(REDIS_URL, {
    tls: REDIS_URL.startsWith("rediss://") ? {} : undefined,
    maxRetriesPerRequest: null, // Required for BullMQ
    lazyConnect: true,
  });

  redisClient.on("connect", () => console.log("✅ Redis connected"));
  redisClient.on("error", (err) => console.error("❌ Redis error:", err));

  return redisClient;
}

// Separate connection factory for BullMQ (needs its own connection)
export function createRedisConnection(): Redis {
  return new Redis(REDIS_URL, {
    tls: REDIS_URL.startsWith("rediss://") ? {} : undefined,
    maxRetriesPerRequest: null,
  });
}
