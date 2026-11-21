"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, RefreshCw } from "lucide-react";
import { CatalogFilterBar } from "./CatalogFilterBar";
import { CatalogTable } from "./CatalogTable";
import type { Product } from "@/types/catalog";

interface CatalogSectionProps {
  storeId: string;
  storeSlug: string;
}

export function CatalogSection({ storeId, storeSlug }: CatalogSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [search, setSearch] = useState<string>("");
  const [status, setStatus] = useState<string>("all");
  const [stockStatus, setStockStatus] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncFeedback, setSyncFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (status && status !== "all") params.set("status", status);
      if (stockStatus && stockStatus !== "all") params.set("stock_status", stockStatus);
      params.set("page", String(page));
      params.set("limit", "25");

      const res = await fetch(`/api/stores/${storeId}/products?${params.toString()}`);
      if (!res.ok) throw new Error("Error cargando productos");
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      setSyncFeedback({ ok: false, message: "No se pudieron cargar los productos." });
    } finally {
      setLoading(false);
    }
  }, [storeId, search, status, stockStatus, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  async function handleSyncCatalog() {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/sync-catalog`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxPages: 10, limitPerPage: 100 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Fallo en la sincronización");
      }
      setSyncFeedback({
        ok: true,
        message: `Sincronización completada: ${data.totalProcessed} productos procesados (${data.inserted} nuevos, ${data.updated} actualizados).`,
      });
      await loadProducts();
    } catch (err) {
      setSyncFeedback({
        ok: false,
        message: err instanceof Error ? err.message : "Error al sincronizar con WooCommerce.",
      });
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleUpdateProduct(
    productId: string,
    patch: { regular_price?: number; sale_price?: number | null; stock_quantity?: number; status?: string }
  ): Promise<boolean> {
    try {
      const res = await fetch(`/api/stores/${storeId}/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Error actualizando producto");
      const data = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...data.product } : p)));
      return true;
    } catch {
      setSyncFeedback({ ok: false, message: "Error al actualizar y sincronizar el producto." });
      return false;
    }
  }

  function handleResetFilters() {
    setSearch("");
    setStatus("all");
    setStockStatus("all");
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">Catálogo Maestro PIM</h1>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
              {total} refs
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Gestión centralizada de stock, precios y estados sincronizados con WooCommerce ({storeSlug}).
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncCatalog}
          disabled={isSyncing}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm hover:opacity-90 focus:outline-none disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          {isSyncing ? "Sincronizando..." : "Sincronizar Catálogo"}
        </button>
      </div>

      {syncFeedback && (
        <div
          className={`flex items-center justify-between rounded-lg p-3 text-xs ${
            syncFeedback.ok
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          <span>{syncFeedback.message}</span>
          <button
            type="button"
            onClick={() => setSyncFeedback(null)}
            className="text-[11px] underline hover:opacity-80"
          >
            Cerrar
          </button>
        </div>
      )}

      <CatalogFilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        status={status}
        onStatusChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        stockStatus={stockStatus}
        onStockStatusChange={(v) => {
          setStockStatus(v);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          <span className="text-xs">Cargando catálogo...</span>
        </div>
      ) : (
        <CatalogTable products={products} onUpdateProduct={handleUpdateProduct} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>
            Mostrando página {page} de {totalPages} ({total} productos)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="inline-flex items-center rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="inline-flex items-center rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground hover:bg-muted disabled:opacity-40"
            >
              Siguiente
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
