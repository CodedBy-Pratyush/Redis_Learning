import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { redis } from "./config/redis.js";
import productRoutes from "./routes/products.js";

const app = express();
app.use(express.json());
app.use("/products", productRoutes);

app.use((err, req, res, next) => {
  const status = err.name === "ValidationError" ? 400 : err.status || 500;
  res.status(status).json({ message: err.message });
});

await mongoose.connect(process.env.MONGO_URI);
await redis.connect();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
