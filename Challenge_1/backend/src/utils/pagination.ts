export interface PaginationQuery {
  page: number;    // 1-based
  pageSize: number;
}

export function parsePaginationQuery(
  pageRaw: string | undefined,
  pageSizeRaw: string | undefined,
  defaultPageSize = 50,
  maxPageSize = 200
): PaginationQuery {
  let page = Number(pageRaw ?? 1);
  let pageSize = Number(pageSizeRaw ?? defaultPageSize);

  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(pageSize) || pageSize <= 0) pageSize = defaultPageSize;
  if (pageSize > maxPageSize) pageSize = maxPageSize;

  return { page, pageSize };
}
