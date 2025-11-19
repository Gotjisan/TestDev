export interface TreeNode {
  id: string;
  parentId: string | null;
  name: string;
  hasChildren: boolean;
}

export interface SearchResultItem {
  id: string;
  name: string;
  path: { id: string; name: string }[];
}
