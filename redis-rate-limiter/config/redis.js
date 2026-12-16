import { createClient } from "redis";

export const redis = createClient({
  url: process.env.REDIS_URL,
  disableOfflineQueue: true, // fail at once if Redis is down, don't hang requests
});
redis.on("error", (err) => console.error("Redis error:", err.message));
