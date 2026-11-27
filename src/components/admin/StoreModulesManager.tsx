"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Loader2, Search, Store } from "lucide-react";
import {
  MODULE_CATEGORY_META,
  MODULE_CATEGORY_ORDER,
  computeModuleStats,
  filterModules,
  type ModuleCategory,
  type ModuleStatusFilter,
} from "@/lib/modules/moduleRegistry";
import { ModuleCard, type UiModule } from "./ModuleCard";

interface StoreOption {
  id: string;
  name: string;
  slug: string;
}

const STATUS_OPTIONS: Array<{ id: ModuleStatusFilter; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "enabled", label: "Activos" },
  { id: "disabled", label: "Inactivos" },
  { id: "upcoming", label: "Próximamente" },
];

export function StoreModulesManager({ stores }: { stores: StoreOption[] }) {
  const storeSelectId = useId();
  const searchInputId = useId();
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id || "");
  const [modules, setModules] = useState<UiModule[]>([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | ModuleCategory>("all");
  const [statusFilter, setStatusFilter] = useState<ModuleStatusFilter>("all");
  const [loading, setLoading] = useState<boolean>(false);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedStoreId && stores[0]?.id) {
      setSelectedStoreId(stores[0].id);
    }
  }, [stores, selectedStoreId]);

  useEffect(() => {
    if (!selectedStoreId) return;
    let cancelled = false;

    async function loadModules() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/stores/${selectedStoreId}/modules`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { modules?: UiModule[] };
        if (!cancelled) setModules(data.modules ?? []);
      } catch {
        if (!cancelled) setError("No se pudieron cargar los módulos de la tienda.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadModules();
    return () => {
      cancelled = true;
    };
  }, [selectedStoreId]);

  async function handleToggle(key: string, currentEnabled: boolean) {
    setUpdatingKey(key);
    setError(null);
    try {
      const res = await fetch(`/api/admin/stores/${selectedStoreId}/modules`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module_key: key, enabled: !currentEnabled }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Error al conmutar módulo.");
      }
      setModules((prev) =>
        prev.map((m) => (m.key === key ? { ...m, enabled: !currentEnabled } : m))
      );
      setSavedKey(key);
      setTimeout(() => setSavedKey((k) => (k === key ? null : k)), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : `No se pudo actualizar el módulo ${key}.`);
    } finally {
      setUpdatingKey(null);
    }
  }

  const stats = useMemo(() => computeModuleStats(modules), [modules]);
  const filteredModules = useMemo(
    () => filterModules(modules, { query, category: categoryFilter, status: statusFilter }),
    [modules, query, categoryFilter, statusFilter]
  );

  const selectedStore = stores.find((s) => s.id === selectedStoreId);

  return (
    <section className="space-y-5 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Control Modular por Tienda
          </h2>
          <p className="text-xs text-muted-foreground">
            {selectedStore ? (
              <>
                <strong className="text-foreground">{selectedStore.name}</strong>:{" "}
                <span className="font-semibold text-foreground">{stats.active}</span> activos de{" "}
                <span className="font-semibold text-foreground">{stats.implemented}</span>{" "}
                habilitables · {stats.upcoming} próximamente
              </>
            ) : (
              "Selecciona una tienda para gestionar sus capacidades SaaS."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={storeSelectId} className="sr-only">
            Seleccionar tienda
          </label>
          <Store className="h-4 w-4 text-muted-foreground shrink-0" />
          <select
            id={storeSelectId}
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="min-h-[38px] rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.slug})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Counter Pills & Search / Status Filters */}
      <div className="flex flex-col gap-3 border-y border-border/60 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === "all"
                ? "border-foreground bg-foreground text-background"
                : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            Todas ({stats.active}/{stats.implemented})
          </button>
          {MODULE_CATEGORY_ORDER.map((cat) => {
            const cStats = stats.byCategory[cat];
            const on = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  on
                    ? "border-foreground bg-foreground text-background"
                    : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {MODULE_CATEGORY_META[cat].label} ({cStats.active}/{cStats.implemented})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <label htmlFor={searchInputId} className="sr-only">
              Buscar módulos
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar módulo, clave o canal…"
              className="min-h-[38px] w-full rounded-xl border border-border/80 bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
            {STATUS_OPTIONS.map((opt) => {
              const on = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    on
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          <span className="text-xs">Cargando módulos...</span>
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-xs text-muted-foreground">
          No hay módulos que coincidan con los filtros actuales.
        </div>
      ) : (
        <div className="space-y-6">
          {MODULE_CATEGORY_ORDER.map((cat) => {
            const catModules = filteredModules.filter((m) => m.category === cat);
            if (catModules.length === 0) return null;
            const catStats = stats.byCategory[cat];
            return (
              <div key={cat} className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                      {MODULE_CATEGORY_META[cat].label}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      {MODULE_CATEGORY_META[cat].description}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {catStats.active}/{catStats.implemented} activos
                    {catStats.upcoming > 0 ? ` · ${catStats.upcoming} próx.` : ""}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {catModules.map((mod) => (
                    <ModuleCard
                      key={mod.key}
                      mod={mod}
                      isUpdating={updatingKey === mod.key}
                      isJustSaved={savedKey === mod.key}
                      onToggle={handleToggle}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
