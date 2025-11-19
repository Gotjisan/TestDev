const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  orderCount: number;
  orderTotal: number;
}

export interface PagedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type SortBy = "name" | "email" | "createdAt" | "orderTotal";
export type SortDir = "asc" | "desc";

export async function fetchUsers(params: {
  page: number;
  pageSize: number;
  search: string;
  sortBy: SortBy;
  sortDir: SortDir;
}): Promise<PagedResponse<UserRow>> {
  const q = new URLSearchParams();
  q.set("page", String(params.page));
  q.set("pageSize", String(params.pageSize));
  if (params.search.trim()) q.set("search", params.search.trim());
  q.set("sortBy", params.sortBy);
  q.set("sortDir", params.sortDir);

  const res = await fetch(`${API_BASE_URL}/api/users?` + q.toString());

  if (!res.ok) {
    throw new Error(`Failed to fetch users: ${res.status}`);
  }

  return res.json();
}
