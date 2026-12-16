import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { cache, invalidate } from "../middleware/cache.js";

const router = Router();

const ALL = "products:all";

// Check product ID
router.param("id", (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  next();
});

// Get all products
router.get(
  "/",
  cache(() => ALL),
  async (req, res, next) => {
    try {
      const products = await Product.find().lean();
      res.json(products);
    } catch (err) {
      next(err);
    }
  },
);

// Get single product
router.get(
  "/:id",
  cache((req) => `products:${req.params.id}`),
  async (req, res, next) => {
    try {
      const product = await Product.findById(req.params.id).lean();

      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      res.json(product);
    } catch (err) {
      next(err);
    }
  },
);

// Add product
router.post("/", async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    await invalidate(ALL);

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// Update product
router.put("/:id", async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await invalidate(ALL, `products:${req.params.id}`);

    res.json(product);
  } catch (err) {
    next(err);
  }
});

export default router;
