"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, PackageCheck, Phone, ShoppingCart } from "lucide-react";
import { MarketplaceOrdersWorkspace } from "@/components/marketplaces/orders/MarketplaceOrdersWorkspace";
import { SidebarPeriodSelector } from "@/components/navigation/SidebarPeriodSelector";
import { OrderForensicDialog } from "@/components/OrderForensicDialog";
import { OrdersTableSection } from "@/components/OrdersTableSection";
import { Badge } from "@/components/ui/badge";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import type { OrderRecord, PeriodKey } from "@/types/domain";

export type OrdersHubTab = "all" | "marketplaces" | "rescue";

interface OrdersHubWorkspaceProps {
  storeId: string;
  storeSlug: string;
  storeName: string;
  period: PeriodKey;
  canEdit: boolean;
  isSuperAdmin: boolean;
  initialTab: OrdersHubTab;
  fraudRadar: FraudRadarSummary;
  initialOrders: OrderRecord[];
  initialTotal: number;
  platforms: string[];
}

export function OrdersHubWorkspace({
  storeId,
  storeSlug,
  storeName,
  period,
  canEdit,
  isSuperAdmin,
  initialTab,
  fraudRadar,
  initialOrders,
  initialTotal,
  platforms,
}: OrdersHubWorkspaceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OrdersHubTab>(initialTab);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  function selectTab(next: OrdersHubTab) {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (next === "all") url.searchParams.delete("tab");
      else url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url.toString());
    }
  }

  const tabs: Array<{
    id: OrdersHubTab;
    label: string;
    icon: typeof ShoppingCart;
    badge?: number;
  }> = [
    { id: "all", label: "Todos los pedidos", icon: ShoppingCart },
    { id: "marketplaces", label: "Cola Marketplaces", icon: PackageCheck },
    {
      id: "rescue",
      label: "Rescate Comercial",
      icon: Phone,
      badge: fraudRadar.rescueCount,
    },
  ];

  const rescueFilter =
    fraudRadar.allRescueOrderIds.length > 0
      ? {
          label: `Rescate Comercial (${fraudRadar.rescueCount} clientes web)`,
          orderIds: fraudRadar.allRescueOrderIds,
        }
      : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Pedidos
          </h1>
          <p className="text-xs text-muted-foreground">
            {storeName} · Operativa diaria unificada de WooCommerce, cola pre-Woo de marketplaces y rescate comercial
          </p>
        </div>

        {activeTab === "marketplaces" ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>Cola en tiempo real · Sin filtro de periodo</span>
          </div>
        ) : (
          <Suspense fallback={null}>
            <SidebarPeriodSelector storeSlug={storeSlug} />
          </Suspense>
        )}
      </header>

      {/* Single-row accessible ARIA tablist (modern-web-guidance: tabs) */}
      <div
        role="tablist"
        aria-label="Vistas de Pedidos"
        className="flex items-center gap-1 overflow-x-auto border-b border-border/80"
      >
        {tabs.map(({ id, label, icon: Icon, badge }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              id={`orders-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => selectTab(id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
              {typeof badge === "number" && badge > 0 && (
                <Badge
                  variant="warning"
                  className="px-1.5 py-0 text-[10px] font-mono tabular-nums"
                >
                  {badge}
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab panels */}
      {activeTab === "all" && (
        <div role="tabpanel" aria-labelledby="orders-tab-all">
          <OrdersTableSection
            storeId={storeId}
            period={period}
            initialOrders={initialOrders}
            initialTotal={initialTotal}
            platforms={platforms}
            fraudRadar={fraudRadar}
            onOpenForensic={(orderRowId) => setSelectedOrderId(orderRowId)}
          />
        </div>
      )}

      {activeTab === "marketplaces" && (
        <div role="tabpanel" aria-labelledby="orders-tab-marketplaces">
          <MarketplaceOrdersWorkspace
            key={storeId}
            storeId={storeId}
            storeSlug={storeSlug}
            storeName={storeName}
            isSuperAdmin={isSuperAdmin}
            embedded={true}
          />
        </div>
      )}

      {activeTab === "rescue" && (
        <div role="tabpanel" aria-labelledby="orders-tab-rescue" className="space-y-4">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold text-foreground">
                Rescate Comercial · {fraudRadar.rescueCount} cliente(s) en ventana activa
              </p>
              <p className="text-muted-foreground">
                Solo checkout web WooCommerce (≥ 2 intentos fallidos sin compra cobrada). Excluye pedidos de marketplaces y casos marcados como fraude o descartados.
              </p>
            </div>
            <Badge variant="warning" className="font-mono text-[11px] tabular-nums">
              {fraudRadar.allRescueOrderIds.length} pedidos vinculados
            </Badge>
          </div>

          {rescueFilter ? (
            <OrdersTableSection
              storeId={storeId}
              period={period}
              initialOrders={initialOrders}
              initialTotal={initialTotal}
              platforms={platforms}
              incidentFilter={rescueFilter}
              fraudRadar={fraudRadar}
              onOpenForensic={(orderRowId) => setSelectedOrderId(orderRowId)}
            />
          ) : (
            <div className="rounded-xl border border-border/80 bg-card p-10 text-center text-xs text-muted-foreground">
              No hay clientes pendientes de rescate comercial en el periodo seleccionado.
            </div>
          )}
        </div>
      )}

      <OrderForensicDialog
        orderId={selectedOrderId}
        storeId={storeId}
        storeName={storeName}
        canEdit={canEdit}
        initialTab="commercial"
        onClose={() => setSelectedOrderId(null)}
        onCrmUpdated={() => router.refresh()}
      />
    </div>
  );
}
