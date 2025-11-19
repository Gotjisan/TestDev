import React from "react";
import type { UserRow, SortBy, SortDir } from "../api/client";

interface Props {
  items: UserRow[];
  loading: boolean;
  error: string | null;
  sortBy: SortBy;
  sortDir: SortDir;
  onSortChange: (sortBy: SortBy) => void;
}

const headers: { key: SortBy | "id" | "orderCount"; label: string; sortable?: boolean }[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "Name", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "createdAt", label: "Created At", sortable: true },
  { key: "orderCount", label: "Order Count" },
  { key: "orderTotal", label: "Total Order Amount", sortable: true }
];

export const UsersTable: React.FC<Props> = React.memo(
  ({ items, loading, error, sortBy, sortDir, onSortChange }) => {
    const handleSort = (key: SortBy | "id" | "orderCount") => {
      if (key === "id" || key === "orderCount") return;
      onSortChange(key as SortBy);
    };

    if (loading) return <div>Loading users...</div>;
    if (error) return <div style={{ color: "red" }}>Error: {error}</div>;
    if (!items.length) return <div>No data.</div>;

    return (
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h.key}
                onClick={() => h.sortable && handleSort(h.key)}
                style={{
                  borderBottom: "1px solid #ccc",
                  textAlign: "left",
                  padding: 4,
                  cursor: h.sortable ? "pointer" : "default"
                }}
              >
                {h.label}
                {h.sortable && sortBy === h.key && (
                  <span> {sortDir === "asc" ? "▲" : "▼"}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((u) => (
            <tr key={u.id}>
              <td style={{ borderBottom: "1px solid #eee", padding: 4 }}>{u.id}</td>
              <td style={{ borderBottom: "1px solid #eee", padding: 4 }}>{u.name}</td>
              <td style={{ borderBottom: "1px solid #eee", padding: 4 }}>{u.email}</td>
              <td style={{ borderBottom: "1px solid #eee", padding: 4 }}>
                {new Date(u.createdAt).toLocaleString()}
              </td>
              <td style={{ borderBottom: "1px solid #eee", padding: 4 }}>{u.orderCount}</td>
              <td style={{ borderBottom: "1px solid #eee", padding: 4 }}>{u.orderTotal}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
);
