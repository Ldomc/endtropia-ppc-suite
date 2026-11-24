"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Loader2, RefreshCw, Zap, Database } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { CatalogFilterBar } from "./CatalogFilterBar";
import { CatalogTable } from "./CatalogTable";
import type { Product, ProductStatus } from "@/types/catalog";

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
  const [syncProgress, setSyncProgress] = useState<{ current: number; total: number; processed: number } | null>(null);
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

  async function handleSyncCatalog(mode: "full" | "recent" = "recent") {
    setIsSyncing(true);
    setSyncFeedback(null);
    let currentPage = 1;
    let expectedTotalPages = 1;
    let totalProcessed = 0;
    let totalInserted = 0;
    let totalUpdated = 0;
    let totalUnchanged = 0;
    const limitPerPage = 100;
    const modifiedAfter =
      mode === "recent"
        ? new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString().split("T")[0]
        : undefined;

    try {
      while (currentPage <= expectedTotalPages) {
        setSyncProgress({ current: currentPage, total: expectedTotalPages, processed: totalProcessed });
        const res = await fetch(`/api/stores/${storeId}/sync-catalog`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startPage: currentPage, maxPages: 1, limitPerPage, modifiedAfter }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(`${data.error || "Fallo en la sincronización"}${data.details ? `: ${data.details}` : ""}`);

        expectedTotalPages = Math.max(expectedTotalPages, data.totalPages || 1);
        totalProcessed += data.totalProcessed || 0;
        totalInserted += data.inserted || 0;
        totalUpdated += data.updated || 0;
        totalUnchanged += data.unchanged || 0;

        if (data.totalProcessed === 0 || !data.hasMore) break;
        currentPage++;
      }

      const summaryText =
        mode === "recent" && totalProcessed === 0
          ? "Sincronización rápida: no hay productos modificados en las últimas 48h."
          : `Sincronización ${mode === "recent" ? "rápida" : "completa"}: ${totalProcessed} refs procesadas (${totalInserted} nuevos, ${totalUpdated} actualizados, ${totalUnchanged} sin cambios).`;

      setSyncFeedback({ ok: true, message: summaryText });
      await loadProducts();
    } catch (err) {
      setSyncFeedback({ ok: false, message: err instanceof Error ? err.message : "Error al sincronizar con WooCommerce." });
    } finally {
      setIsSyncing(false);
      setSyncProgress(null);
    }
  }

  async function handleUpdateProduct(
    productId: string,
    patch: { title?: string; regular_price?: number; sale_price?: number | null; stock_quantity?: number; status?: ProductStatus }
  ): Promise<boolean> {
    try {
      const res = await fetch(`/api/stores/${storeId}/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Error al actualizar y sincronizar el producto.");
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...data.product } : p)));
      return true;
    } catch (err) {
      setSyncFeedback({ ok: false, message: err instanceof Error ? err.message : "Error al actualizar el producto." });
      return false;
    }
  }

  const handleResetFilters = () => {
    setSearch("");
    setStatus("all");
    setStockStatus("all");
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">Catálogo Maestro PIM</h1>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">{total} refs</span>
          </div>
          <p className="text-xs text-muted-foreground">Gestión centralizada de stock, precios y estados sincronizados con WooCommerce ({storeSlug}).</p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={isSyncing}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm hover:opacity-90 focus:outline-none disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "Sincronizando..." : "Sincronizar Catálogo"}</span>
              <ChevronDown className="h-3 w-3 ml-0.5 opacity-80" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 p-1.5 text-xs">
            <DropdownMenuItem
              onClick={() => handleSyncCatalog("recent")}
              className="flex flex-col items-start gap-1 p-2 cursor-pointer rounded-md hover:bg-muted focus:bg-muted"
            >
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                <span>Cambios Recientes (48h)</span>
              </div>
              <span className="text-[11px] text-muted-foreground leading-snug">Rápido (~2 seg). Pide a WooCommerce solo productos modificados recientemente.</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 border-border/60" />
            <DropdownMenuItem
              onClick={() => handleSyncCatalog("full")}
              className="flex flex-col items-start gap-1 p-2 cursor-pointer rounded-md hover:bg-muted focus:bg-muted"
            >
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <Database className="h-3.5 w-3.5 text-primary" />
                <span>Volcado Completo</span>
              </div>
              <span className="text-[11px] text-muted-foreground leading-snug">Recorre todas las referencias página a página para reconstruir el catálogo desde cero.</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {syncProgress && (
        <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-foreground">
          <RefreshCw className="h-4 w-4 animate-spin text-primary shrink-0" />
          <div className="flex-1 space-y-1">
            <div className="flex justify-between font-medium">
              <span>Sincronizando catálogo con WooCommerce...</span>
              <span>Lote {syncProgress.current} de {syncProgress.total} ({syncProgress.processed} refs procesadas)</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary/20">
              <div
                className="h-full bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${Math.min(100, Math.round((syncProgress.current / syncProgress.total) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {syncFeedback && (
        <div className={`flex items-center justify-between rounded-lg p-3 text-xs ${syncFeedback.ok ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-destructive/10 text-destructive"}`}>
          <span>{syncFeedback.message}</span>
          <button type="button" onClick={() => setSyncFeedback(null)} className="text-[11px] underline hover:opacity-80">Cerrar</button>
        </div>
      )}

      <CatalogFilterBar
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        status={status}
        onStatusChange={(v) => { setStatus(v); setPage(1); }}
        stockStatus={stockStatus}
        onStockStatusChange={(v) => { setStockStatus(v); setPage(1); }}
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
          <span>Mostrando página {page} de {totalPages} ({total} productos)</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="inline-flex items-center rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Anterior
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="inline-flex items-center rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground hover:bg-muted disabled:opacity-40"
            >
              Siguiente <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
