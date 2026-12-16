import "dotenv/config";
import mongoose from "mongoose";
import Product from "./models/Product.js";
import { redis } from "./config/redis.js";

const products = [
  {
    name: "Mechanical Keyboard",
    price: 2999,
    category: "Electronics",
    stock: 25,
  },
  { name: "Wireless Mouse", price: 899, category: "Electronics", stock: 60 },
  { name: "Laptop Stand", price: 1299, category: "Accessories", stock: 40 },
  { name: "USB-C Hub", price: 1799, category: "Accessories", stock: 30 },
  { name: "Notebook Pack", price: 249, category: "Stationery", stock: 100 },
  { name: "Water Bottle", price: 499, category: "Lifestyle", stock: 75 },
];

await mongoose.connect(process.env.MONGO_URI);
await redis.connect();
await Product.deleteMany({});
const saved = await Product.insertMany(products);
await redis.del(["products:all"]);
console.log(saved.map((p) => `${p._id}  ${p.name}`).join("\n"));
await mongoose.disconnect();
await redis.quit();
