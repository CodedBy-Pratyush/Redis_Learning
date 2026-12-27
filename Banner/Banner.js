import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis("redis://localhost:6379");
const bannerKey = "app:banner";

app.post("/banner", async (req, res) => {
  const message = req.body?.message ?? "Welcome to Chai aur Redis";

  await redis.set(bannerKey, message);

  res.json({ success: true });
});

app.get("/banner", async (req, res) => {
  const message = await redis.get(bannerKey);

  res.json({ message });
});

app.delete("/banner", async (req, res) => {
  await redis.del(bannerKey);

  res.json({ success: true });
});

app.get("/banner/exists", async (req, res) => {
  const exists = await redis.exists(bannerKey);

  res.json({ exists: Boolean(exists) });
});

app.listen(3000, ()=>{
  console.log("connect and run");
});


//Concepts: SET, GET, DEL, EXISTS