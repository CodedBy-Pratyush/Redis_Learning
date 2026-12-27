import express from "express";
import Redis from "ioredis";


const app = express();
app.use(express.json());

const redis = new Redis("redis://localhost:6380");

redis.on("connect", () => console.log("Redis connected"));
redis.on("error", (err) => console.log("Redis error:", err));

// Store user as JSON
app.post("/user/:id/json", async (req, res) => {
  try {
    const key = `user:${req.params.id}:json`;

    await redis.set(key, JSON.stringify(req.body));

    res.json({ status: "saved as json" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get user JSON
app.get("/user/:id/json", async (req, res) => {
  try {
    const key = `user:${req.params.id}:json`;

    const raw = await redis.get(key);

    res.json(raw ? JSON.parse(raw) : null);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Store user as Hash
app.post("/user/:id/hash", async (req, res) => {
  try {
    const key = `user:${req.params.id}:hash`;

    await redis.hset(key, req.body);

    res.json({ status: "saved as hash" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get user Hash
app.get("/user/:id/hash", async (req, res) => {
  try {
    const key = `user:${req.params.id}:hash`;

    const user = await redis.hgetall(key);

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(6000, () => {
  console.log("Server running on port 6000");
});
