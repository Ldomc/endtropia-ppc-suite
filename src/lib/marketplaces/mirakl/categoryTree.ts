// Endtropia Hub — Hierarchical Category Tree & Ancestor Resolution
// Resolves parent -> child inheritance for marketplace category filters and commission rules

export interface StoreCategoryNode {
  id: number | string;
  name: string;
  slug: string;
  parent_id?: number | string | null;
  product_count?: number;
}

export interface CategoryHierarchyIndex {
  byId: Map<string, StoreCategoryNode>;
}

/** Indexes store categories by numeric/string ID for O(1) ancestor traversal. */
export function buildCategoryHierarchyIndex(
  categories: StoreCategoryNode[] = []
): CategoryHierarchyIndex {
  const byId = new Map<string, StoreCategoryNode>();
  for (const cat of categories) {
    if (cat.id != null) byId.set(String(cat.id), cat);
  }
  return { byId };
}

function addNodeIdentifiers(target: Set<string>, node: { id?: unknown; slug?: unknown; name?: unknown }) {
  for (const val of [node.id, node.slug, node.name]) {
    if (val != null) {
      const s = String(val).toLowerCase().trim();
      if (s) target.add(s);
    }
  }
}

/**
 * Extracts category identifiers grouped by specificity depth:
 * layer[0] = most specific (leaf) categories assigned to product,
 * layer[1] = parents, layer[2] = grandparents, etc.
 */
export function getProductCategoryLayers(
  productAttrs: Record<string, unknown>,
  hierarchyIndex?: CategoryHierarchyIndex
): Array<Set<string>> {
  const rawCats = productAttrs.categories;
  if (!Array.isArray(rawCats) || rawCats.length === 0) return [];

  // Merge store-wide index with inline category objects from the product
  const nodeById = new Map<string, StoreCategoryNode>(hierarchyIndex?.byId);
  const directNodes: Array<{ id?: string; raw: unknown; parentId?: string }> = [];
  const parentIdsInProduct = new Set<string>();

  for (const c of rawCats) {
    if (typeof c === "string" || typeof c === "number") {
      directNodes.push({ raw: c });
    } else if (c && typeof c === "object") {
      const obj = c as { id?: number | string; slug?: string; name?: string; parent?: number | string };
      const idStr = obj.id != null ? String(obj.id) : undefined;
      const existing = idStr ? nodeById.get(idStr) : undefined;
      const rawParent = obj.parent ?? existing?.parent_id;
      const parentStr = rawParent != null && Number(rawParent) > 0 ? String(rawParent) : undefined;

      if (idStr && !existing && obj.name) {
        nodeById.set(idStr, { id: obj.id!, name: obj.name, slug: obj.slug || obj.name, parent_id: parentStr ?? 0 });
      }
      if (parentStr) parentIdsInProduct.add(parentStr);
      directNodes.push({ id: idStr, raw: obj, parentId: parentStr });
    }
  }

  // Leaf categories on product (not acting as parent of another assigned category) come first
  const leafLayer = new Set<string>();
  const frontier: string[] = [];
  const visitedIds = new Set<string>();

  for (const item of directNodes) {
    if (typeof item.raw === "string" || typeof item.raw === "number") {
      const s = String(item.raw).toLowerCase().trim();
      if (s) leafLayer.add(s);
      continue;
    }
    if (item.id && parentIdsInProduct.has(item.id)) continue;
    addNodeIdentifiers(leafLayer, item.raw as { id?: unknown; slug?: unknown; name?: unknown });
    if (item.id) visitedIds.add(item.id);
    if (item.parentId) frontier.push(item.parentId);
  }

  // Fallback if circular references prevented identifying a leaf
  if (leafLayer.size === 0) {
    for (const item of directNodes) {
      if (item.id) {
        addNodeIdentifiers(leafLayer, item.raw as { id?: unknown; slug?: unknown; name?: unknown });
        visitedIds.add(item.id);
        if (item.parentId) frontier.push(item.parentId);
      }
    }
  }

  const layers: Array<Set<string>> = [];
  if (leafLayer.size > 0) layers.push(leafLayer);

  let currentFrontier = frontier;
  while (currentFrontier.length > 0) {
    const layer = new Set<string>();
    const nextFrontier: string[] = [];
    for (const parentId of currentFrontier) {
      if (visitedIds.has(parentId)) continue;
      visitedIds.add(parentId);
      const node = nodeById.get(parentId);
      if (!node) continue;
      addNodeIdentifiers(layer, node);
      if (node.parent_id != null && Number(node.parent_id) > 0) {
        nextFrontier.push(String(node.parent_id));
      }
    }
    if (layer.size > 0) layers.push(layer);
    currentFrontier = nextFrontier;
  }

  return layers;
}

/** Builds human-readable breadcrumb path (e.g. "Smartphones › Móviles Apple") for UI display. */
export function formatCategoryBreadcrumb(
  cat: StoreCategoryNode,
  byId: Map<string, StoreCategoryNode>
): string {
  const parts = [cat.name];
  const visited = new Set<string>([String(cat.id)]);
  let currentParent = cat.parent_id != null ? String(cat.parent_id) : "0";

  while (currentParent && currentParent !== "0" && !visited.has(currentParent)) {
    visited.add(currentParent);
    const parentNode = byId.get(currentParent);
    if (!parentNode) break;
    parts.unshift(parentNode.name);
    currentParent = parentNode.parent_id != null ? String(parentNode.parent_id) : "0";
  }

  return parts.join(" › ");
}
