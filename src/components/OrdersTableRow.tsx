import { Shield } from "lucide-react";
import { formatDateTime, formatEur } from "@/lib/format";
import { computeOrderTrust } from "@/lib/fraud/orderTrust";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import {
  FAILED_ORDER_STATUSES,
  PAID_ORDER_STATUSES,
} from "@/lib/metrics/commissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OrderRecord } from "@/types/domain";

interface OrdersTableRowProps {
  order: OrderRecord;
  fraudRadar?: FraudRadarSummary;
  onOpenForensic?: (orderRowId: number) => void;
}

export function OrdersTableRow({
  order,
  fraudRadar,
  onOpenForensic,
}: OrdersTableRowProps) {
  const s = order.status.toLowerCase();
  const badgeVariant = PAID_ORDER_STATUSES.has(s)
    ? "success"
    : FAILED_ORDER_STATUSES.has(s)
    ? "destructive"
    : "warning";

  const trust = computeOrderTrust(order, fraudRadar);

  return (
    <tr className="transition-colors hover:bg-muted/40">
      <th
        scope="row"
        className="whitespace-nowrap px-3.5 py-3 font-mono font-medium text-foreground"
      >
        #{order.woo_order_id}
      </th>
      <td className="whitespace-nowrap px-3.5 py-3 text-muted-foreground font-mono text-[11px]">
        {formatDateTime(order.ordered_at)}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3">
        <Badge
          variant={badgeVariant}
          className="text-[10px] font-mono uppercase tracking-tight px-2 py-0.5"
        >
          {order.status}
        </Badge>
      </td>
      <td className="px-3.5 py-3">
        <div className="max-w-[190px] truncate text-foreground font-medium">
          {order.customer_name || order.customer_email || "Invitado"}
        </div>
        {order.customer_city ? (
          <div className="text-[11px] text-muted-foreground truncate">
            {order.customer_city}
          </div>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3">
        <div className="flex items-center gap-1.5">
          <Badge
            variant={trust.variant}
            className="font-mono text-[10px] font-bold px-1.5 py-0.5 tabular-nums"
          >
            {trust.score}%
          </Badge>
          <span className="text-[11px] text-muted-foreground truncate max-w-[85px]">
            {trust.label}
          </span>
        </div>
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-muted-foreground text-[11px]">
        {order.payment_method_title || order.payment_method || "—"}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono font-bold tabular-nums text-foreground">
        {formatEur(order.revenue)}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-right">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onOpenForensic?.(order.id)}
          className="h-7 gap-1 px-2 text-[11px]"
        >
          <Shield className="h-3 w-3 text-indigo-500 dark:text-indigo-400" />
          <span>Auditar</span>
        </Button>
      </td>
    </tr>
  );
}
