import "dotenv/config";
import express from "express";
import { redis } from "./config/redis.js";
import apiRoutes from "./routes/api.js";

const app = express();
app.use(express.json());
app.use("/api", apiRoutes);

await redis.connect();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
