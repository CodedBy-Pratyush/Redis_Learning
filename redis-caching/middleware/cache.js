import { redis } from "../config/redis.js";

const TTL = 60; // seconds

export const cache = (makeKey) => async (req, res, next) => {
  const key = makeKey(req);

  try {
    const cached = await redis.get(key); // GET
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json(JSON.parse(cached));
    }
  } catch (err) {
    console.error("Cache read failed:", err.message);
  }

  // MISS: let the route query MongoDB, then save whatever it sends
  res.set("X-Cache", "MISS");
  const sendJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200) {
      redis
        .set(key, JSON.stringify(body), { EX: TTL }) // SET with TTL
        .catch((err) => console.error("Cache write failed:", err.message));
    }
    return sendJson(body);
  };
  next();
};

// Cache invalidation: a failure here must not fail a write that already succeeded
export const invalidate = async (...keys) => {
  try {
    await redis.del(keys); // DEL
  } catch (err) {
    console.error("Cache invalidation failed:", err.message);
  }
};
