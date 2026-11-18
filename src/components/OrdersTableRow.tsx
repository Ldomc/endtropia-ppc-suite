import { Shield } from "lucide-react";
import { formatDateTime, formatEur } from "@/lib/format";
import {
  FAILED_ORDER_STATUSES,
  PAID_ORDER_STATUSES,
} from "@/lib/metrics/commissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OrderRecord } from "@/types/domain";

interface OrdersTableRowProps {
  order: OrderRecord;
  onOpenForensic?: (orderRowId: number) => void;
}

export function OrdersTableRow({ order, onOpenForensic }: OrdersTableRowProps) {
  const s = order.status.toLowerCase();
  const badgeVariant = PAID_ORDER_STATUSES.has(s)
    ? "success"
    : FAILED_ORDER_STATUSES.has(s)
    ? "destructive"
    : "warning";

  return (
    <tr className="transition-colors hover:bg-slate-800/40">
      <th
        scope="row"
        className="whitespace-nowrap px-3.5 py-3 font-mono font-medium text-white"
      >
        #{order.woo_order_id}
      </th>
      <td className="whitespace-nowrap px-3.5 py-3 text-slate-400 font-mono text-[11px]">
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
        <div className="max-w-[190px] truncate text-slate-200 font-medium">
          {order.customer_name || order.customer_email || "Invitado"}
        </div>
        {order.customer_city ? (
          <div className="text-[11px] text-slate-500 truncate">
            {order.customer_city}
          </div>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-slate-300">
        <span className="font-medium">{order.first_platform}</span>
        {order.last_platform && order.last_platform !== order.first_platform ? (
          <span className="text-slate-500"> → {order.last_platform}</span>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-slate-400 text-[11px]">
        {order.payment_method_title || order.payment_method || "—"}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono font-bold tabular-nums text-white">
        {formatEur(order.revenue)}
      </td>
      <td className="whitespace-nowrap px-3.5 py-3 text-right">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onOpenForensic?.(order.id)}
          className="h-7 gap-1 px-2 text-[11px] border-slate-700/80 bg-slate-900/60 hover:border-indigo-500/50 hover:bg-slate-800 text-slate-200"
        >
          <Shield className="h-3 w-3 text-indigo-400" />
          <span>Auditar</span>
        </Button>
      </td>
    </tr>
  );
}
