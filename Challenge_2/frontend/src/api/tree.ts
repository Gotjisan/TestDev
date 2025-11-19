const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export interface TreeNode {
  id: string;
  parentId: string | null;
  name: string;
  hasChildren: boolean;
}

export interface SearchMatch {
  id: string;
  name: string;
  path: { id: string; name: string }[];
}

export async function getRoot(): Promise<TreeNode[]> {
  const res = await fetch(`${BASE}/api/nodes/root`);
  if (!res.ok) {
    throw new Error(`Failed to load root nodes (${res.status})`);
  }
  const data = await res.json();
  return data.items as TreeNode[];
}

export async function getChildren(id: string): Promise<TreeNode[]> {
  const res = await fetch(`${BASE}/api/nodes/${encodeURIComponent(id)}/children`);
  if (!res.ok) {
    throw new Error(`Failed to load children (${res.status})`);
  }
  const data = await res.json();
  return data.items as TreeNode[];
}

export async function searchNodes(q: string, limit = 100): Promise<SearchMatch[]> {
  const params = new URLSearchParams();
  params.set("q", q);
  params.set("limit", String(limit));

  const res = await fetch(`${BASE}/api/search?` + params.toString());
  if (!res.ok) {
    throw new Error(`Failed to search (${res.status})`);
  }
  const data = await res.json();
  return data.items as SearchMatch[];
}
