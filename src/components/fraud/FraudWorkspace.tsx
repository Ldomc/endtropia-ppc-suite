"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { FraudRadarSection } from "@/components/FraudRadarSection";
import { SidebarPeriodSelector } from "@/components/navigation/SidebarPeriodSelector";
import { OrderForensicDialog } from "@/components/OrderForensicDialog";
import { OrdersTableSection } from "@/components/OrdersTableSection";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import type { OrderRecord, PeriodKey } from "@/types/domain";

interface FraudWorkspaceProps {
  storeId: string;
  storeSlug: string;
  storeName: string;
  period: PeriodKey;
  canEdit: boolean;
  fraudRadar: FraudRadarSummary;
  initialOrders: OrderRecord[];
  initialTotal: number;
  platforms: string[];
}

export function FraudWorkspace({
  storeId,
  storeSlug,
  storeName,
  period,
  canEdit,
  fraudRadar,
  initialOrders,
  initialTotal,
  platforms,
}: FraudWorkspaceProps) {
  const router = useRouter();
  const [incidentFilter, setIncidentFilter] = useState<{
    label: string;
    orderIds: number[];
  } | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Antifraude
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
              <ShieldAlert className="h-3 w-3" />
              Solo checkout WooCommerce
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {storeName} · Centinela de rechazos, ráfagas de bots y multi-identidad (excluye pedidos de marketplaces)
          </p>
        </div>

        <Suspense fallback={null}>
          <SidebarPeriodSelector storeSlug={storeSlug} />
        </Suspense>
      </header>

      <FraudRadarSection
        radar={fraudRadar}
        onSelectFilter={(label, orderIds) => setIncidentFilter({ label, orderIds })}
      />

      <OrdersTableSection
        storeId={storeId}
        period={period}
        initialOrders={initialOrders}
        initialTotal={initialTotal}
        platforms={platforms}
        incidentFilter={incidentFilter}
        fraudRadar={fraudRadar}
        onClearIncidentFilter={() => setIncidentFilter(null)}
        onOpenForensic={(orderRowId) => setSelectedOrderId(orderRowId)}
      />

      <OrderForensicDialog
        orderId={selectedOrderId}
        storeId={storeId}
        storeName={storeName}
        canEdit={canEdit}
        initialTab="security"
        onClose={() => setSelectedOrderId(null)}
        onCrmUpdated={() => router.refresh()}
      />
    </div>
  );
}
