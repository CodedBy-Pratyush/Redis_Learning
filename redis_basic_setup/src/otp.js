import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis("redis://localhost:6379");

const otpKey = (phone) => `otp:${phone}`;

app.post("/otp", async (req, res) => {
  const { phone } = req.body;
  const otp = Math.floor(1000 + Math.random() * 9000);

  await redis.set(otpKey(phone), otp, "EX", 30);

  res.json({ otp });
});

app.post("/otp/verify", async (req, res) => {
  const { phone, otp } = req.body;
  const key = otpKey(phone);

  const savedOtp = await redis.get(key);

  if (!savedOtp || savedOtp !== String(otp)) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  await redis.del(key);

  res.json({ message: "OTP verified" });
});

app.get("/otp/:phone/ttl", async (req, res) => {
  const ttl = await redis.ttl(otpKey(req.params.phone));
  res.json({ ttl });
});

app.listen(5000);

//Concepts: (SET, GET, DEL, TTL, EX);