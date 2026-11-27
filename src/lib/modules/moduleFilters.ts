import type { ModuleCategory, ModuleDefinition } from "./moduleRegistry.ts";

export interface ModuleCategoryMeta {
  label: string;
  description: string;
}

export const MODULE_CATEGORY_ORDER: readonly ModuleCategory[] = [
  "base",
  "marketplace",
  "marketing",
  "operations",
] as const;

export const MODULE_CATEGORY_META: Record<ModuleCategory, ModuleCategoryMeta> = {
  base: {
    label: "Base",
    description: "Conectores esenciales y sincronización principal de tienda.",
  },
  marketplace: {
    label: "Marketplaces",
    description: "Canales de venta externos, Mirakl, APIs propias y comparadores.",
  },
  marketing: {
    label: "Feeds & Marketing",
    description: "Feeds XML/JSONL de catálogo y automatizaciones comerciales.",
  },
  operations: {
    label: "Operaciones",
    description: "Auto-aceptación de pedidos, reservas y conciliación de stock.",
  },
};

export interface ModuleStateItem extends ModuleDefinition {
  enabled: boolean;
}

export type ModuleStatusFilter = "all" | "enabled" | "disabled" | "upcoming";

export interface ModuleFilterOptions {
  query?: string;
  category?: "all" | ModuleCategory;
  status?: ModuleStatusFilter;
}

export interface CategoryStats {
  total: number;
  implemented: number;
  upcoming: number;
  active: number;
}

export interface ModuleStatsSummary extends CategoryStats {
  byCategory: Record<ModuleCategory, CategoryStats>;
}

export function resolveModuleEnabled(
  def: ModuleDefinition,
  dbStateMap: ReadonlyMap<string, boolean>
): boolean {
  if (!def.implemented) return false;
  const keys = [def.key, ...(def.legacyKeys ?? [])];
  if (keys.some((k) => dbStateMap.get(k) === true)) return true;
  if (keys.some((k) => dbStateMap.has(k))) return false;
  return def.defaultEnabled;
}

export function filterModules<T extends ModuleStateItem>(
  modules: readonly T[],
  options: ModuleFilterOptions = {}
): T[] {
  const q = options.query?.trim().toLowerCase() ?? "";
  const category = options.category ?? "all";
  const status = options.status ?? "all";

  return modules.filter((m) => {
    if (category !== "all" && m.category !== category) return false;
    if (status === "enabled" && (!m.implemented || !m.enabled)) return false;
    if (status === "disabled" && (!m.implemented || m.enabled)) return false;
    if (status === "upcoming" && m.implemented) return false;
    if (!q) return true;

    return (
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.key.toLowerCase().includes(q) ||
      Boolean(m.badgeHint?.toLowerCase().includes(q))
    );
  });
}

function emptyCategoryStats(): CategoryStats {
  return { total: 0, implemented: 0, upcoming: 0, active: 0 };
}

export function computeModuleStats(modules: readonly ModuleStateItem[]): ModuleStatsSummary {
  const byCategory: Record<ModuleCategory, CategoryStats> = {
    base: emptyCategoryStats(),
    marketplace: emptyCategoryStats(),
    marketing: emptyCategoryStats(),
    operations: emptyCategoryStats(),
  };

  let total = 0;
  let implemented = 0;
  let upcoming = 0;
  let active = 0;

  for (const m of modules) {
    const cat = byCategory[m.category];
    total += 1;
    cat.total += 1;
    if (m.implemented) {
      implemented += 1;
      cat.implemented += 1;
      if (m.enabled) {
        active += 1;
        cat.active += 1;
      }
    } else {
      upcoming += 1;
      cat.upcoming += 1;
    }
  }

  return { total, implemented, upcoming, active, byCategory };
}
