import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis("redis://localhost:6379");

app.post("/user/:id/json", async (req, res) => {
  const key = `user:${req.params.id}:json`;

  await redis.set(key, JSON.stringify(req.body));

  res.json({ status: "saved as json" });
});

app.get("/user/:id/json", async (req, res) => {
  const key = `user:${req.params.id}:json`;

  const raw = await redis.get(key);

  res.json(raw ? JSON.parse(raw) : null);
});

app.post("/user/:id/hash", async (req, res) => {
  const key = `user:${req.params.id}:hash`;

  await redis.hset(key, req.body);

  res.json({ status: "saved as hash" });
});

app.get("/user/:id/hash", async (req, res) => {
  const key = `user:${req.params.id}:hash`;

  const user = await redis.hgetall(key);

  res.json(user);
});

app.listen(3000);



//Concepts: JSON storage, Redis Hashes, HSET, HGETALL