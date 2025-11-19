import React, { useEffect, useMemo, useState } from "react";
import { fetchUsers } from "./api/client";
import type { SortBy, SortDir, UserRow } from "./api/client";
import { UsersTable } from "./components/UsersTable";
import { PaginationControls } from "./components/PaginationControls";
import { SearchInput } from "./components/SearchInput";
import "./App.css";

const DEFAULT_PAGE_SIZE = 50;

const App: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const [items, setItems] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // debounce search 250ms
  useEffect(() => {
    const h = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset ไปหน้าแรกเมื่อเปลี่ยน search
    }, 250);
    return () => clearTimeout(h);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchUsers({
          page,
          pageSize,
          search: debouncedSearch,
          sortBy,
          sortDir,
        });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (e: unknown) {
        if (cancelled) return;
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("Unknown error");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page, pageSize, debouncedSearch, sortBy, sortDir]);

  const handleSortChange = (key: SortBy) => {
    setPage(1);
    if (sortBy === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
  };

  const statusText = useMemo(() => {
    if (loading) return "Loading data...";
    if (error) return "Error loading data";
    if (!loading && !error && items.length === 0) return "No data";
    return "";
  }, [loading, error, items.length]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / pageSize)),
    [total, pageSize]
  );

  const showingFrom = useMemo(
    () => (items.length === 0 ? 0 : (page - 1) * pageSize + 1),
    [page, pageSize, items.length]
  );
  const showingTo = useMemo(
    () => (page - 1) * pageSize + items.length,
    [page, pageSize, items.length]
  );

  return (
    <div className="app-root">
      <div className="app-shell">
        {/* Header */}
        <header className="app-header">
          <div className="app-header-title">
            <h1>Users / Orders Dashboard</h1>
            <p>Monitor signups, orders, and user activity in real time.</p>
          </div>
          <div className="app-header-metrics">
            <div className="metric-card">
              <span className="metric-label">Total Users</span>
              <span className="metric-value">
                {total.toLocaleString("en-US")}
              </span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Page</span>
              <span className="metric-value">
                {page} / {totalPages}
              </span>
            </div>
          </div>
        </header>

        {/* Toolbar (Search + Status) */}
        <section className="app-toolbar">
          <div className="toolbar-left">
            <SearchInput value={search} onChange={setSearch} />
          </div>
          <div className="toolbar-right">
            {statusText && (
              <span
                className={[
                  "status-pill",
                  loading ? "status-pill-loading" : "",
                  error ? "status-pill-error" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {statusText}
              </span>
            )}
          </div>
        </section>

        {/* Main Card */}
        <main className="app-main-card">
          <UsersTable
            items={items}
            loading={loading}
            error={error}
            sortBy={sortBy}
            sortDir={sortDir}
            onSortChange={handleSortChange}
          />
        </main>

        {/* Footer / Pagination */}
        <footer className="app-footer">
          <div className="footer-left">
            <PaginationControls
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
            />
          </div>
          <div className="footer-right">
            <span className="footer-text">
              Showing{" "}
              <strong>
                {showingFrom}-{showingTo}
              </strong>{" "}
              of <strong>{total.toLocaleString("en-US")}</strong> users
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
