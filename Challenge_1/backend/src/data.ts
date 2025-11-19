// src/data.ts
import { Order, Product, User, UserAggregate, UserRow } from "./types";

export let users: User[] = [];
export let products: Product[] = [];
export let orders: Order[] = [];

// map userId -> aggregate
export let userAggregates = new Map<number, UserAggregate>();

// index ตาราง userRows ที่คำนวณแล้ว และ sort ไว้ล่วงหน้า
export type SortBy = "name" | "email" | "createdAt" | "orderTotal";
export type SortDir = "asc" | "desc";
export type SortKey =
  | "name:asc"
  | "name:desc"
  | "email:asc"
  | "email:desc"
  | "createdAt:asc"
  | "createdAt:desc"
  | "orderTotal:asc"
  | "orderTotal:desc";

const ALL_SORT_KEYS: SortKey[] = [
  "name:asc",
  "name:desc",
  "email:asc",
  "email:desc",
  "createdAt:asc",
  "createdAt:desc",
  "orderTotal:asc",
  "orderTotal:desc"
];

// unfiltered, sorted ตาม sort key
const userRowsBySort = new Map<SortKey, UserRow[]>();

export function clearData() {
  users = [];
  products = [];
  orders = [];
  userAggregates = new Map();
  userRowsBySort.clear();
}

export function recomputeAggregates() {
  const map = new Map<number, UserAggregate>();

  for (const order of orders) {
    const agg = map.get(order.userId) || { orderCount: 0, orderTotal: 0 };
    agg.orderCount += 1;
    agg.orderTotal += order.amount;
    map.set(order.userId, agg);
  }

  userAggregates = map;
}

export function getUserAggregate(userId: number): UserAggregate {
  return (
    userAggregates.get(userId) || {
      orderCount: 0,
      orderTotal: 0
    }
  );
}

/**
 * สร้าง userRows (User + aggregate) แล้วทำ index sort ล่วงหน้า
 * เรียกหลังจาก seed ข้อมูลทุกครั้ง
 */
export function rebuildUserRowsIndexes() {
  const base: UserRow[] = users.map((u) => ({
    ...u,
    ...getUserAggregate(u.id)
  }));

  for (const key of ALL_SORT_KEYS) {
    const copy = base.slice();
    copy.sort((a, b) => compareUserRow(a, b, key));
    userRowsBySort.set(key, copy);
  }
}

/**
 * คืน array ที่ sort แล้วตาม sortKey (แบบ unfiltered)
 */
export function getUserRowsSorted(sortKey: SortKey): readonly UserRow[] {
  const rows = userRowsBySort.get(sortKey);
  if (!rows) return [];
  return rows;
}

/**
 * ตัวช่วย map (sortBy, sortDir) -> SortKey
 */
export function toSortKey(sortBy: SortBy, sortDir: SortDir): SortKey {
  return `${sortBy}:${sortDir}` as SortKey;
}

/**
 * เปรียบเทียบสำหรับการ sort userRow
 */
export function compareUserRow(a: UserRow, b: UserRow, key: SortKey): number {
  const [field, dir] = key.split(":") as [SortBy, SortDir];
  let comp = 0;

  switch (field) {
    case "name":
      comp = a.name.localeCompare(b.name);
      break;
    case "email":
      comp = a.email.localeCompare(b.email);
      break;
    case "createdAt":
      comp = a.createdAt.localeCompare(b.createdAt);
      break;
    case "orderTotal":
      comp = a.orderTotal - b.orderTotal;
      break;
    default:
      comp = 0;
  }

  return dir === "asc" ? comp : -comp;
}
