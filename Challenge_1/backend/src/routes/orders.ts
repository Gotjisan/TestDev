import { Router } from "express";
import { orders } from "../data";
import { parsePaginationQuery } from "../utils/pagination";

const router = Router();

/**
 * GET /api/users/:id/orders
 */
router.get("/users/:id/orders", (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isFinite(userId)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const { page, pageSize } = parsePaginationQuery(
    req.query.page as string | undefined,
    req.query.pageSize as string | undefined
  );

  const userOrders = orders.filter((o) => o.userId === userId);
  const total = userOrders.length;

  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = userOrders.slice(start, end);

  res.json({
    items,
    total,
    page,
    pageSize
  });
});

export default router;
