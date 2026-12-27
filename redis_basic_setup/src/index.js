import express from "express";
import Redis from "ioredis";
import mongoose from "mongoose";

const app = express();

const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");

app.get("/redis", async (req, res) => {
  const reply = await redis.ping();

  return res.json({ redis: reply });
});

app.get("/mongo", async (req, res) => {
  const mongoUrl =
    process.env.MONGO_URL ?? "mongodb://localhost:27017/chai-aur-redis";

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(mongoUrl);
  }

  return res.json({
    mongo: "connected",
    db: mongoose.connection.db?.databaseName,
  });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
