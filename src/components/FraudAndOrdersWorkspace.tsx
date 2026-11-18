"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FraudRadarSection } from "@/components/FraudRadarSection";
import { OrderForensicDialog } from "@/components/OrderForensicDialog";
import { OrdersTableSection } from "@/components/OrdersTableSection";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import type { OrderRecord, PeriodKey } from "@/types/domain";

interface FraudAndOrdersWorkspaceProps {
  storeId: string;
  storeName: string;
  period: PeriodKey;
  canEdit: boolean;
  fraudRadar: FraudRadarSummary;
  initialOrders: OrderRecord[];
  initialTotal: number;
  platforms: string[];
}

export function FraudAndOrdersWorkspace({
  storeId,
  storeName,
  period,
  canEdit,
  fraudRadar,
  initialOrders,
  initialTotal,
  platforms,
}: FraudAndOrdersWorkspaceProps) {
  const router = useRouter();
  const [incidentFilter, setIncidentFilter] = useState<{
    label: string;
    orderIds: number[];
  } | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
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
        onClose={() => setSelectedOrderId(null)}
        onCrmUpdated={() => router.refresh()}
      />
    </div>
  );
}
