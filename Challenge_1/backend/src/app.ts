// src/app.ts
import express from "express";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import usersRouter from "./routes/users";
import ordersRouter from "./routes/orders";
import {
  clearData,
  users,
  products,
  orders,
  recomputeAggregates,
  rebuildUserRowsIndexes
} from "./data";
import { setSeed, randomInt } from "./utils/rng";
import { User, Product, Order } from "./types";

const app = express();

app.use(express.json());
app.use(compression());

const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";
app.use(
  cors({
    origin: corsOrigin
  })
);

// health check
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// dev seed endpoint
app.post("/dev/seed", (req, res) => {
  const usersCount = Number(req.query.users || 50000);
  const ordersCount = Number(req.query.orders || 500000);
  const productsCount = Number(req.query.products || 10000);

  clearData();
  setSeed(42);

  const now = Date.now();

  // users
  for (let i = 1; i <= usersCount; i++) {
    const createdAt = new Date(
      now - randomInt(0, 365 * 24 * 60 * 60 * 1000)
    ).toISOString();

    const user: User = {
      id: i,
      name: `User ${i}`,
      email: `user${i}@example.com`,
      createdAt
    };
    users.push(user);
  }

  // products
  for (let i = 1; i <= productsCount; i++) {
    const product: Product = {
      id: i,
      name: `Product ${i}`,
      price: randomInt(10, 1000)
    };
    products.push(product);
  }

  // orders
  for (let i = 1; i <= ordersCount; i++) {
    const userId = randomInt(1, usersCount);
    const productId = randomInt(1, productsCount);
    const price = products[productId - 1].price;
    const amount = randomInt(1, 10) * price;
    const createdAt = new Date(
      now - randomInt(0, 365 * 24 * 60 * 60 * 1000)
    ).toISOString();

    const order: Order = {
      id: i,
      userId,
      productId,
      amount,
      createdAt
    };
    orders.push(order);
  }

  recomputeAggregates();
  rebuildUserRowsIndexes(); // 👈 สร้าง index ตาม sort ต่าง ๆ

  res.json({
    users: users.length,
    products: products.length,
    orders: orders.length
  });
});

// rate limit /api/users
const usersLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120
});
app.use("/api/users", usersLimiter);

// routes
app.use("/api/users", usersRouter); // /api/users
app.use("/api", ordersRouter);      // /api/users/:id/orders

export default app;
