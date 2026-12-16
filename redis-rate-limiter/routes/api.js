import { Router } from "express";
import { rateLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.get("/data", rateLimiter({ name: "data" }), (req, res) => {
  res.json({ message: "Here is your data", time: new Date().toISOString() });
});

router.post("/login", rateLimiter({ name: "login" }), (req, res) => {
  const { email, password } = req.body ?? {};
  // Demo check only. A real app compares a hashed password from MongoDB.
  if (email === "test@example.com" && password === "secret123") {
    return res.json({ message: "Login successful" });
  }
  res.status(401).json({ message: "Invalid credentials" });
});

export default router;
