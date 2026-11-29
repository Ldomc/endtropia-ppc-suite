"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, RefreshCw, Zap, Database } from "lucide-react";
import { CatalogFilterBar } from "./CatalogFilterBar";
import { CatalogTable } from "./CatalogTable";
import type { Product, ProductStatus } from "@/types/catalog";

interface CatalogSectionProps {
  storeId: string;
  storeSlug?: string;
}

export function CatalogSection({ storeId }: CatalogSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [search, setSearch] = useState<string>("");
  const [status, setStatus] = useState<string>("all");
  const [stockStatus, setStockStatus] = useState<string>("all");
  const [channel, setChannel] = useState<string>("all");
  const [channelStatus, setChannelStatus] = useState<string>("all");
  const [activeChannels, setActiveChannels] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncingMode, setSyncingMode] = useState<"recent" | "full" | null>(null);
  const [syncProgress, setSyncProgress] = useState<{ current: number; total: number; processed: number } | null>(null);
  const [syncFeedback, setSyncFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (status && status !== "all") params.set("status", status);
      if (stockStatus && stockStatus !== "all") params.set("stock_status", stockStatus);
      if (channel && channel !== "all") params.set("channel", channel);
      if (channelStatus && channelStatus !== "all") params.set("channel_status", channelStatus);
      params.set("page", String(page));
      params.set("limit", "25");

      const res = await fetch(`/api/stores/${storeId}/products?${params.toString()}`);
      if (!res.ok) throw new Error("Error cargando productos");
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      if (Array.isArray(data.activeChannels)) {
        setActiveChannels(data.activeChannels);
      }
    } catch {
      setSyncFeedback({ ok: false, message: "No se pudieron cargar los productos." });
    } finally {
      setLoading(false);
    }
  }, [storeId, search, status, stockStatus, channel, channelStatus, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  async function handleSyncCatalog(mode: "full" | "recent" = "recent") {
    setIsSyncing(true);
    setSyncingMode(mode);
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
      setSyncingMode(null);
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
    setChannel("all");
    setChannelStatus("all");
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-foreground">Catálogo Maestro PIM</h1>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">{total} refs</span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Flechas de paginación superior sin texto */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              title="Página anterior"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              title="Página siguiente"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Botón doble split: 48h (Zap) | Full (Database) */}
          <div className="inline-flex items-center rounded-full bg-primary text-primary-foreground shadow-sm border border-primary/20">
            <button
              type="button"
              onClick={() => handleSyncCatalog("recent")}
              disabled={isSyncing}
              title="Sincronizar cambios recientes (48h)"
              className="inline-flex h-8 w-9 items-center justify-center rounded-l-full hover:bg-primary-foreground/15 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSyncing && syncingMode === "recent" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
            </button>
            <span className="h-4 w-px bg-primary-foreground/30" />
            <button
              type="button"
              onClick={() => handleSyncCatalog("full")}
              disabled={isSyncing}
              title="Volcado completo de catálogo"
              className="inline-flex h-8 w-9 items-center justify-center rounded-r-full hover:bg-primary-foreground/15 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSyncing && syncingMode === "full" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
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
        channel={channel}
        onChannelChange={(v) => { setChannel(v); setChannelStatus("all"); setPage(1); }}
        channelStatus={channelStatus}
        onChannelStatusChange={(v) => { setChannelStatus(v); setPage(1); }}
        activeChannels={activeChannels}
        onReset={handleResetFilters}
      />

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          <span className="text-xs">Cargando catálogo...</span>
        </div>
      ) : (
        <CatalogTable
          storeId={storeId}
          products={products}
          onUpdateProduct={handleUpdateProduct}
          onRefresh={loadProducts}
        />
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
