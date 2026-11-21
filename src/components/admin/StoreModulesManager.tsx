"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Store, ToggleLeft, ToggleRight } from "lucide-react";
import type { ModuleCategory } from "@/lib/modules/moduleRegistry";

interface StoreOption {
  id: string;
  name: string;
  slug: string;
}

interface UiModule {
  key: string;
  name: string;
  description: string;
  category: ModuleCategory;
  enabled: boolean;
  requiresIntegration: boolean;
}

const CATEGORY_TITLES: Record<ModuleCategory, string> = {
  marketplace: "Canales & Marketplaces",
  operations: "Operaciones & Conciliación",
  marketing: "Marketing & Automatizaciones",
  base: "Núcleo de Tienda",
};

export function StoreModulesManager({ stores }: { stores: StoreOption[] }) {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id || "");
  const [modules, setModules] = useState<UiModule[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedStoreId) return;
    let cancelled = false;

    async function loadModules() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/stores/${selectedStoreId}/modules`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setModules(data.modules || []);
      } catch {
        if (!cancelled) setError("No se pudieron cargar los módulos de la tienda.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadModules();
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
      if (!res.ok) throw new Error("Error al conmutar módulo");
      setModules((prev) =>
        prev.map((m) => (m.key === key ? { ...m, enabled: !currentEnabled } : m))
      );
      setSavedKey(key);
      setTimeout(() => setSavedKey((k) => (k === key ? null : k)), 1800);
    } catch {
      setError(`No se pudo actualizar el módulo ${key}.`);
    } finally {
      setUpdatingKey(null);
    }
  }

  const categories: ModuleCategory[] = ["marketplace", "operations", "marketing", "base"];

  return (
    <div className="space-y-6 rounded-xl border border-border/70 bg-card p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Control Modular de Capacidades
          </h2>
          <p className="text-xs text-muted-foreground">
            Activa o desactiva marketplaces, conciliación y automatizaciones de forma independiente.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.slug})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          <span className="text-xs">Cargando módulos...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => {
            const catModules = modules.filter((m) => m.category === cat);
            if (catModules.length === 0) return null;
            return (
              <div key={cat} className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {CATEGORY_TITLES[cat]}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {catModules.map((m) => {
                    const isUpdating = updatingKey === m.key;
                    const isJustSaved = savedKey === m.key;
                    return (
                      <div
                        key={m.key}
                        className={`flex flex-col justify-between rounded-lg border p-3.5 transition-colors ${
                          m.enabled
                            ? "border-primary/30 bg-primary/5"
                            : "border-border/60 bg-muted/20 opacity-80"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-foreground">
                              {m.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggle(m.key, m.enabled)}
                              disabled={isUpdating}
                              className="text-foreground transition-opacity hover:opacity-80 focus:outline-none disabled:opacity-50"
                              title={m.enabled ? "Desactivar" : "Activar"}
                            >
                              {isUpdating ? (
                                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                              ) : isJustSaved ? (
                                <Check className="h-5 w-5 text-emerald-500" />
                              ) : m.enabled ? (
                                <ToggleRight className="h-6 w-6 text-primary" />
                              ) : (
                                <ToggleLeft className="h-6 w-6 text-muted-foreground" />
                              )}
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                            {m.description}
                          </p>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between pt-1 text-[10px]">
                          <span
                            className={`inline-flex items-center rounded px-1.5 py-0.5 font-medium ${
                              m.enabled
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {m.enabled ? "Activo" : "Inactivo"}
                          </span>
                          {m.requiresIntegration && (
                            <span className="text-muted-foreground/70">Requiere API</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
