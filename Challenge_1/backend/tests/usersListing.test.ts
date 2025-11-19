// tests/usersListing.test.ts
import {
  compareUserRow,
  rebuildUserRowsIndexes,
  getUserRowsSorted,
  toSortKey,
  users,
  orders,
  products,
  userAggregates,
  clearData,
  recomputeAggregates
} from "../src/data";
import type { User, Order, Product, UserRow } from "../src/types";

describe("users listing", () => {
  beforeAll(() => {
    clearData();

    const u: User[] = [
      { id: 1, name: "Alice", email: "alice@test.com", createdAt: "2024-01-01T00:00:00.000Z" },
      { id: 2, name: "Bob", email: "bob@test.com", createdAt: "2024-01-02T00:00:00.000Z" },
      { id: 3, name: "Charlie", email: "charlie@test.com", createdAt: "2024-01-03T00:00:00.000Z" }
    ];
    const p: Product[] = [
      { id: 1, name: "P1", price: 10 },
      { id: 2, name: "P2", price: 20 }
    ];
    const o: Order[] = [
      { id: 1, userId: 1, productId: 1, amount: 10, createdAt: "2024-01-01T01:00:00.000Z" },
      { id: 2, userId: 1, productId: 2, amount: 20, createdAt: "2024-01-01T02:00:00.000Z" },
      { id: 3, userId: 2, productId: 2, amount: 20, createdAt: "2024-01-02T01:00:00.000Z" }
    ];

    users.push(...u);
    products.push(...p);
    orders.push(...o);

    recomputeAggregates();
    rebuildUserRowsIndexes();
  });

  it("computes aggregates correctly", () => {
    const key = toSortKey("createdAt", "asc");
    const rows = getUserRowsSorted(key) as UserRow[];

    const alice = rows.find((r) => r.id === 1)!;
    const bob = rows.find((r) => r.id === 2)!;
    const charlie = rows.find((r) => r.id === 3)!;

    expect(alice.orderCount).toBe(2);
    expect(alice.orderTotal).toBe(30);
    expect(bob.orderCount).toBe(1);
    expect(bob.orderTotal).toBe(20);
    expect(charlie.orderCount).toBe(0);
    expect(charlie.orderTotal).toBe(0);
  });

  it("sorts by orderTotal desc correctly", () => {
    const key = toSortKey("orderTotal", "desc");
    const rows = getUserRowsSorted(key) as UserRow[];

    const idsInOrder = rows.map((r) => r.id);
    expect(idsInOrder).toEqual([1, 2, 3]); // Alice 30, Bob 20, Charlie 0
  });

  it("supports stable pagination window", () => {
    const key = toSortKey("createdAt", "asc");
    const rows = getUserRowsSorted(key) as UserRow[];

    const pageSize = 2;
    const page1 = rows.slice(0, pageSize).map((r) => r.id);
    const page2 = rows.slice(pageSize, pageSize * 2).map((r) => r.id);

    expect(page1).toEqual([1, 2]);
    expect(page2).toEqual([3]);
  });

  it("filtering by email substring keeps sort order", () => {
    const key = toSortKey("name", "asc");
    const rows = getUserRowsSorted(key) as UserRow[];

    const filtered = rows.filter((u) => u.email.includes("test.com"));
    const names = filtered.map((u) => u.name);
    expect(names).toEqual(["Alice", "Bob", "Charlie"]);
  });
});
