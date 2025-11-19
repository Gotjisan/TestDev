import React, { useEffect, useMemo, useState } from "react";
import { getRoot, getChildren, searchNodes } from "../api/tree";
import type { TreeNode, SearchMatch } from "../api/tree";

type TreeNodeWithState = TreeNode;

interface TreeNodeProps {
  node: TreeNodeWithState;
  level: number;
  expandedIds: Set<string>;
  onToggleExpand: (node: TreeNodeWithState) => void;
  isMatch: boolean;
  highlightTerm: string;
  isLoadingChildren: boolean;
}

/** แสดงชื่อ node พร้อม highlight คำที่ค้นหา */
function HighlightedName({ name, term }: { name: string; term: string }) {
  const q = term.trim().toLowerCase();
  if (!q) return <span>{name}</span>;

  const lower = name.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx === -1) return <span>{name}</span>;

  const before = name.slice(0, idx);
  const match = name.slice(idx, idx + q.length);
  const after = name.slice(idx + q.length);

  return (
    <span>
      {before}
      <mark className="tree-highlight">{match}</mark>
      {after}
    </span>
  );
}

const TreeNodeItem: React.FC<TreeNodeProps> = ({
  node,
  level,
  expandedIds,
  onToggleExpand,
  isMatch,
  highlightTerm,
  isLoadingChildren,
}) => {
  const isExpanded = expandedIds.has(node.id);
  const hasChildren = node.hasChildren;
  const icon = hasChildren ? (isExpanded ? "▾" : "▸") : "•";

  return (
    <div
      className="tree-node-row"
      style={{ paddingLeft: level * 18 }}
      onClick={() => hasChildren && onToggleExpand(node)}
    >
      <div className="tree-node-inner">
        <span
          className={
            "tree-node-icon" + (hasChildren ? " tree-node-icon-expandable" : "")
          }
        >
          {icon}
        </span>
        <span
          className={
            "tree-node-label" + (isMatch ? " tree-node-label-match" : "")
          }
        >
          <HighlightedName name={node.name} term={highlightTerm} />
          {isLoadingChildren && (
            <span className="tree-node-loading"> (...)</span>
          )}
        </span>
      </div>
    </div>
  );
};

export const OrgTree: React.FC = () => {
  /** Map: id -> node */
  const [nodesById, setNodesById] = useState<Map<string, TreeNodeWithState>>(
    () => new Map()
  );
  /** Map: parentId -> children (lazy loaded) */
  const [childrenByParentId, setChildrenByParentId] = useState<
    Map<string | null, TreeNodeWithState[]>
  >(() => new Map());

  /** node ที่ถูก expand อยู่ */
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set()
  );
  /** parent ที่เคยโหลด children แล้ว (ใช้ cache กัน fetch ซ้ำ) */
  const [loadedParents, setLoadedParents] = useState<Set<string | null>>(
    () => new Set()
  );
  /** parent ที่กำลังโหลด children อยู่ (กัน double fetch) */
  const [loadingParents, setLoadingParents] = useState<Set<string>>(
    () => new Set()
  );

  /** สำหรับ search */
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchMatches, setSearchMatches] = useState<Set<string>>(
    () => new Set()
  );

  /** UI states */
  const [loadingRoot, setLoadingRoot] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ----------------------------------------
   * 1) โหลด root nodes ครั้งแรก
   * --------------------------------------*/
  useEffect(() => {
    let cancelled = false;

    const loadRoot = async () => {
      try {
        setLoadingRoot(true);
        setError(null);
        const roots = await getRoot();
        if (cancelled) return;

        setNodesById((prev) => {
          const m = new Map(prev);
          for (const n of roots) m.set(n.id, n);
          return m;
        });

        setChildrenByParentId((prev) => {
          const m = new Map(prev);
          m.set(null, roots);
          return m;
        });

        setLoadedParents((prev) => {
          const s = new Set(prev);
          s.add(null);
          return s;
        });
      } catch (e: unknown) {
        if (cancelled) return;
        const msg =
          e instanceof Error ? e.message : "Failed to load root nodes";
        setError(msg);
      } finally {
        if (!cancelled) setLoadingRoot(false);
      }
    };

    loadRoot();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ----------------------------------------
   * 2) Debounce search input 300ms
   * --------------------------------------*/
  useEffect(() => {
    const h = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(h);
  }, [search]);

  /* ----------------------------------------
   * 3) Effect สำหรับ search
   * --------------------------------------*/
  useEffect(() => {
    const term = debouncedSearch.trim();
    if (!term) {
      setSearchMatches(new Set());
      return;
    }

    let cancelled = false;

    const runSearch = async () => {
      try {
        setLoadingSearch(true);
        setError(null);

        const results = await searchNodes(term);
        if (cancelled) return;

        const nodesToAdd = new Map<string, TreeNodeWithState>();
        const childLists = new Map<string | null, TreeNodeWithState[]>();
        const expandedSet = new Set<string>();
        const matchSet = new Set<string>();

        for (const item of results as SearchMatch[]) {
          matchSet.add(item.id);

          const path = item.path;
          for (let i = 0; i < path.length; i++) {
            const p = path[i];
            const parentId = i === 0 ? null : path[i - 1].id;
            const hasChildren = i < path.length - 1;

            const node: TreeNodeWithState = {
              id: p.id,
              parentId,
              name: p.name,
              hasChildren,
            };

            if (!nodesToAdd.has(node.id)) {
              nodesToAdd.set(node.id, node);
            }

            if (parentId !== null) {
              const list = childLists.get(parentId) ?? [];
              if (!list.find((n) => n.id === node.id)) {
                list.push(node);
              }
              childLists.set(parentId, list);
            }

            if (i < path.length - 1) {
              expandedSet.add(p.id);
            }
          }
        }

        setNodesById((prev) => {
          const m = new Map(prev);
          for (const node of nodesToAdd.values()) {
            if (!m.has(node.id)) m.set(node.id, node);
          }
          return m;
        });

        setChildrenByParentId((prev) => {
          const m = new Map(prev);
          for (const [parentId, list] of childLists.entries()) {
            const existing = m.get(parentId) ?? [];
            const merged = [...existing];

            for (const child of list) {
              if (!merged.find((n) => n.id === child.id)) {
                merged.push(child);
              }
            }

            merged.sort((a, b) => a.name.localeCompare(b.name));
            m.set(parentId, merged);
          }
          return m;
        });

        setLoadedParents((prev) => {
          const s = new Set(prev);
          for (const id of expandedSet) s.add(id);
          return s;
        });

        setExpandedIds(expandedSet);
        setSearchMatches(matchSet);
      } catch (e: unknown) {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : "Search failed";
        setError(msg);
      } finally {
        if (!cancelled) setLoadingSearch(false);
      }
    };

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch]);

  /* ----------------------------------------
   * 4) Toggle expand + lazy-load children
   * --------------------------------------*/
  const handleToggleExpand = async (node: TreeNodeWithState) => {
    const id = node.id;
    if (!node.hasChildren) return;

    if (loadedParents.has(id) && !loadingParents.has(id)) {
      setExpandedIds((prev) => {
        const s = new Set(prev);
        if (s.has(id)) s.delete(id);
        else s.add(id);
        return s;
      });
      return;
    }

    if (loadingParents.has(id)) return;

    try {
      setLoadingParents((prev) => {
        const s = new Set(prev);
        s.add(id);
        return s;
      });

      const children = await getChildren(id);

      setNodesById((prev) => {
        const m = new Map(prev);
        for (const c of children) m.set(c.id, c);
        return m;
      });

      setChildrenByParentId((prev) => {
        const m = new Map(prev);
        m.set(id, children);
        return m;
      });

      setLoadedParents((prev) => {
        const s = new Set(prev);
        s.add(id);
        return s;
      });

      setExpandedIds((prev) => {
        const s = new Set(prev);
        s.add(id);
        return s;
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load children";
      setError(msg);
    } finally {
      setLoadingParents((prev) => {
        const s = new Set(prev);
        s.delete(id);
        return s;
      });
    }
  };

  /* ----------------------------------------
   * 5) Rendering tree
   * --------------------------------------*/
  const rootNodes = useMemo(
    () => childrenByParentId.get(null) ?? [],
    [childrenByParentId]
  );

  const renderBranch = (
    nodes: TreeNodeWithState[],
    level: number
  ): React.ReactNode =>
    nodes.map((node) => {
      const children = childrenByParentId.get(node.id) ?? [];
      const isExpanded = expandedIds.has(node.id);
      const isMatch = searchMatches.has(node.id);
      const isLoadingChildren = loadingParents.has(node.id);

      return (
        <React.Fragment key={node.id}>
          <TreeNodeItem
            node={node}
            level={level}
            expandedIds={expandedIds}
            onToggleExpand={handleToggleExpand}
            isMatch={isMatch}
            highlightTerm={debouncedSearch}
            isLoadingChildren={isLoadingChildren}
          />
          {isExpanded && children.length > 0 && renderBranch(children, level + 1)}
        </React.Fragment>
      );
    });

  useMemo(() => {
    return nodesById.size;
  }, [nodesById]);

  return (
    <section className="tree-section">
      <header className="tree-header">
        <div>
          <h1>Challenge 2 – Org Tree Explorer</h1>
        </div>
      </header>

      <div className="tree-toolbar">
        <div className="tree-search-wrapper">
          <input
            type="text"
            placeholder="Search nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="tree-search-input"
          />
        </div>
        <div className="tree-status">
          {loadingRoot && <span className="tree-status-pill">Loading root…</span>}
          {loadingSearch && (
            <span className="tree-status-pill tree-status-pill-blue">
              Searching…
            </span>
          )}
        </div>
      </div>

      {error && <div className="tree-error">Error: {error}</div>}

      <div className="tree-card">
        {rootNodes.length === 0 && !loadingRoot && (
          <div className="tree-empty">No nodes.</div>
        )}
        {rootNodes.length > 0 && (
          <div className="tree-scroll">{renderBranch(rootNodes, 0)}</div>
        )}
      </div>
    </section>
  );
};