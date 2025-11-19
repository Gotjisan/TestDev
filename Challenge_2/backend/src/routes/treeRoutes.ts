import { Router } from "express";
import { getRootNodes, getChildren, searchNodes } from "../treeStore";

const router = Router();

router.get("/nodes/root", (_req, res) => {
  res.json({ items: getRootNodes() });
});

router.get("/nodes/:id/children", (req, res) => {
  res.json({ items: getChildren(req.params.id) });
});

router.get("/search", (req, res) => {
  const q = String(req.query.q || "");
  const limit = Number(req.query.limit || 100);
  res.json({ items: searchNodes(q, limit) });
});

export default router;
