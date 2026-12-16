import { redis } from "../config/redis.js";

export const rateLimiter = ({ name, limit = 10, windowSec = 60 }) =>
  async (req, res, next) => {
    const key = `rate:${name}:${req.ip}`;

    try {
      // MULTI runs these together, so a counter is never left without an expiry
      const [count, , ttl] = await redis
        .multi()
        .incr(key)                                       // INCR: creates the key at 1
        .addCommand(["EXPIRE", key, String(windowSec), "NX"]) // only if no TTL yet (Redis 7+)
        .ttl(key)                                        // TTL: seconds until reset
        .exec();

      res.set({
        "X-RateLimit-Limit": limit,
        "X-RateLimit-Remaining": Math.max(0, limit - count),
        "X-RateLimit-Reset": ttl,
      });

      if (count > limit) {
        res.set("Retry-After", ttl);
        return res
          .status(429)
          .json({ message: `Too many requests. Try again in ${ttl}s` });
      }
    } catch (err) {
      // Fail open: let the request through if Redis is unavailable
      console.error("Rate limiter failed:", err.message);
    }

    next();
  };
