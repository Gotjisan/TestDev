// src/routes/users.ts
import { Router } from "express";
import {
  getUserRowsSorted,
  toSortKey,
  type SortBy,
  type SortDir
} from "../data";
import { parsePaginationQuery } from "../utils/pagination";
import { normalizeSearch, parseSortBy, parseSortDir } from "../utils/validation";
import type { UserRow } from "../types";

const router = Router();

/**
 * GET /api/users
 * Query:
 *  page, pageSize, search, sortBy, sortDir
 */
router.get("/", (req, res) => {
  const { page, pageSize } = parsePaginationQuery(
    req.query.page as string | undefined,
    req.query.pageSize as string | undefined
  );

  const search = normalizeSearch(req.query.search as string | undefined);
  const sortBy: SortBy = parseSortBy(req.query.sortBy as string | undefined);
  const sortDir: SortDir = parseSortDir(req.query.sortDir as string | undefined);

  const sortKey = toSortKey(sortBy, sortDir);

  const allRowsSorted = getUserRowsSorted(sortKey);

  let filtered: readonly UserRow[];

  if (search) {
    // filter จาก array ที่ sort มาแล้ว → ลำดับ sort ยังถูก
    filtered = allRowsSorted.filter((u) => {
      const name = u.name.toLowerCase();
      const email = u.email.toLowerCase();
      return name.includes(search) || email.includes(search);
    });
  } else {
    // กรณีไม่มี search เราใช้ index ตรง ๆ เลย ไม่ต้อง O(n) map/sort ใหม่
    filtered = allRowsSorted;
  }

  const total = filtered.length;

  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = filtered.slice(start, end);

  res.json({
    items,
    total,
    page,
    pageSize
  });
});

export default router;
