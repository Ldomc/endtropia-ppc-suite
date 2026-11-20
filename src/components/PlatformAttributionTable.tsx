"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  Eye,
  EyeOff,
  GitBranch,
  LayoutList,
  Table as TableIcon,
} from "lucide-react";
import { OrderForensicDialog } from "@/components/OrderForensicDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import {
  enrichAttributionRows,
  generateAttributionExecutive,
} from "@/lib/metrics/attributionExecutive";
import type {
  AttributionCrossFlowRow,
  PlatformAttributionRow,
} from "@/lib/metrics/orderMetrics";
import { AttributionCrossFlowMatrix } from "./attribution/AttributionCrossFlowMatrix";
import { AttributionDetailedTable } from "./attribution/AttributionDetailedTable";
import { AttributionExecutiveCallout } from "./attribution/AttributionExecutiveCallout";
import { AttributionVisualCards } from "./attribution/AttributionVisualCards";

interface PlatformAttributionTableProps {
  rows: PlatformAttributionRow[];
  crossFlow?: AttributionCrossFlowRow[];
  storeId?: string;
  storeName?: string;
  canEdit?: boolean;
}

export function PlatformAttributionTable({
  rows,
  crossFlow = [],
  storeId,
  storeName,
  canEdit = false,
}: PlatformAttributionTableProps) {
  const [isOpen, setIsOpen] = usePersistentState<boolean>(
    "et_section_attribution_open",
    true
  );
  const [showRecommendation, setShowRecommendation] =
    usePersistentState<boolean>("et_rec_attribution_visible", true);
  const [viewMode, setViewMode] = usePersistentState<"visual" | "table" | "journey">(
    "et_attribution_view_mode",
    "visual"
  );
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const enrichedRows = useMemo(() => enrichAttributionRows(rows), [rows]);

  const report = useMemo(
    () => generateAttributionExecutive(enrichedRows, crossFlow),
    [enrichedRows, crossFlow]
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      {/* Section Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <GitBranch className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="platform-attribution-heading"
              className="text-sm font-semibold text-foreground flex items-center gap-2"
            >
              <span>Cierre por Plataforma (First-Touch vs Last-Touch)</span>
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented View Controls (Icon-only buttons with tooltips) */}
          {isOpen ? (
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
              <Button
                type="button"
                variant={viewMode === "visual" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("visual")}
                className={`h-7 w-7 p-0 ${
                  viewMode === "visual"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Vista visual (barras y roles)"
                aria-label="Vista visual (barras y roles)"
              >
                <LayoutList className="h-3.5 w-3.5" />
              </Button>

              <Button
                type="button"
                variant={viewMode === "table" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("table")}
                className={`h-7 w-7 p-0 ${
                  viewMode === "table"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Vista detalle (tabla numérica)"
                aria-label="Vista detalle (tabla numérica)"
              >
                <TableIcon className="h-3.5 w-3.5" />
              </Button>

              <Button
                type="button"
                variant={viewMode === "journey" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("journey")}
                className={`h-7 w-7 p-0 ${
                  viewMode === "journey"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Matriz de recorrido (First → Last)"
                aria-label="Matriz de recorrido (First → Last)"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : null}

          {/* Eye Toggle for Executive Recommendation */}
          {isOpen ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowRecommendation((prev) => !prev)}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
              title={
                showRecommendation
                  ? "Ocultar recomendación inteligente"
                  : "Ver recomendación inteligente"
              }
              aria-label={
                showRecommendation
                  ? "Ocultar recomendación inteligente"
                  : "Ver recomendación inteligente"
              }
            >
              {showRecommendation ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 text-muted-foreground/50" />
              )}
            </Button>
          ) : null}

          <Badge
            variant="outline"
            className="text-[10px] uppercase font-mono text-muted-foreground"
          >
            Solo pedidos cobrados
          </Badge>

          {/* Section Collapsible Toggle */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5 px-2.5 border-border bg-card shadow-xs"
          >
            <span>{isOpen ? "Ocultar" : "Ver"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>
      </header>

      {isOpen ? (
        rows.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            Aún no hay pedidos cobrados en el periodo seleccionado.
          </p>
        ) : (
          <div className="space-y-4">
            {/* Executive Recommendation Box */}
            {showRecommendation ? (
              <AttributionExecutiveCallout report={report} />
            ) : null}

            {/* Content per view mode */}
            {viewMode === "visual" ? (
              <AttributionVisualCards
                rows={enrichedRows}
                onSelectOrder={setSelectedOrderId}
              />
            ) : viewMode === "table" ? (
              <AttributionDetailedTable
                rows={enrichedRows}
                onSelectOrder={setSelectedOrderId}
              />
            ) : (
              <AttributionCrossFlowMatrix
                crossFlow={crossFlow}
                rows={enrichedRows}
              />
            )}

            {/* Informative footer glossary */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
              <p>
                <strong>Origina:</strong> atrae visitas que compran luego por otro canal.{" "}
                <strong>Cierra:</strong> convierte tráfico que empezó en otros sitios.{" "}
                <strong>Pocos datos:</strong> &lt;10 pedidos (no representativo).
              </p>
              <span className="font-mono text-[10px]">
                Aportación neta = Último contacto menos Primer contacto
              </span>
            </div>
          </div>
        )
      ) : (
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>{rows.length} canales comerciales analizados</span>
          <span className="text-[11px] text-indigo-500">
            Haz clic en &quot;Ver&quot; para desplegar análisis
          </span>
        </div>
      )}

      {/* Order Forensic Modal on Order Click */}
      {selectedOrderId !== null && storeId ? (
        <OrderForensicDialog
          orderId={selectedOrderId}
          storeId={storeId}
          storeName={storeName || "Tienda"}
          canEdit={Boolean(canEdit)}
          onClose={() => setSelectedOrderId(null)}
          onCrmUpdated={() => {
            // CRM updated callback
          }}
        />
      ) : null}
    </section>
  );
}
