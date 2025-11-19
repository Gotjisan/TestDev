// src/utils/validation.ts
import type { SortBy, SortDir } from "../data";

export function parseSortBy(raw: string | undefined): SortBy {
  const allowed: SortBy[] = ["name", "email", "createdAt", "orderTotal"];
  if (!raw || !allowed.includes(raw as SortBy)) return "createdAt";
  return raw as SortBy;
}

export function parseSortDir(raw: string | undefined): SortDir {
  if (raw === "desc") return "desc";
  return "asc";
}

export function normalizeSearch(raw: string | undefined): string {
  return (raw ?? "").trim().toLowerCase();
}
