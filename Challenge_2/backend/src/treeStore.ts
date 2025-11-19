import type { TreeNode, SearchResultItem } from "./treeTypes";

const nodesById = new Map<string, TreeNode>();
const childrenByParentId = new Map<string | null, TreeNode[]>();

export function clearTree() {
  nodesById.clear();
  childrenByParentId.clear();
}

export function seedTree(breadth: number, depth: number, maxNodes = 20000) {
  clearTree();

  breadth = Math.max(1, Math.min(breadth, 50));
  depth = Math.max(1, Math.min(depth, 10));

  let created = 0;

  const addNode = (node: TreeNode) => {
    if (created >= maxNodes) return false;
    nodesById.set(node.id, node);
    const list = childrenByParentId.get(node.parentId) ?? [];
    list.push(node);
    childrenByParentId.set(node.parentId, list);
    created++;
    return true;
  };

  const root: TreeNode = {
    id: "root",
    parentId: null,
    name: "Root",
    hasChildren: depth > 1,
  };

  addNode(root);

  let currentLevel = [{ id: root.id, depth: 1 }];

  while (currentLevel.length && created < maxNodes) {
    const nextLevel = [];

    for (const item of currentLevel) {
      if (item.depth >= depth) continue;

      for (let i = 1; i <= breadth; i++) {
        if (created >= maxNodes) break;

        const id = `${item.id}-${i}`;
        const d = item.depth + 1;

        const node: TreeNode = {
          id,
          parentId: item.id,
          name: `Node ${id}`,
          hasChildren: d < depth
        };

        addNode(node);
        if (d < depth) nextLevel.push({ id, depth: d });
      }
    }

    currentLevel = nextLevel;
  }

  // sort children for consistent tree
  for (const [pid, list] of childrenByParentId.entries()) {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }
}

export function getRootNodes(): TreeNode[] {
  return childrenByParentId.get(null) ?? [];
}

export function getChildren(id: string): TreeNode[] {
  return childrenByParentId.get(id) ?? [];
}

export function searchNodes(q: string, limit = 100): SearchResultItem[] {
  const query = q.toLowerCase();
  const results: SearchResultItem[] = [];

  for (const node of nodesById.values()) {
    if (!node.name.toLowerCase().includes(query)) continue;

    const path = [];
    let current: TreeNode | undefined = node;

    while (current) {
      path.push({ id: current.id, name: current.name });
      current = current.parentId ? nodesById.get(current.parentId) : undefined;
    }

    path.reverse();

    results.push({ id: node.id, name: node.name, path });

    if (results.length >= limit) break;
  }

  return results;
}
