import Link from "next/link";
import { formatTimeAgo } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

interface WebhookHealthBadgeProps {
  storeSlug: string;
  latestOrder: {
    wooOrderId: number;
    status: string;
    orderedAt: string;
  } | null;
}

export function WebhookHealthBadge({
  storeSlug,
  latestOrder,
}: WebhookHealthBadgeProps) {
  if (!latestOrder) {
    return (
      <Link
        href={`/stores?store=${encodeURIComponent(storeSlug)}`}
        className="group inline-flex items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-3 py-1.5 text-xs text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-colors"
      >
        <span className="h-2 w-2 rounded-full bg-slate-500" />
        <span>Sin pedidos registrados</span>
        <span className="text-[11px] text-indigo-400 group-hover:underline">
          Probar conexión →
        </span>
      </Link>
    );
  }

  const ageHours =
    (Date.now() - new Date(latestOrder.orderedAt).getTime()) / 3_600_000;
  const isHealthy = ageHours < 24;
  const isStale = ageHours >= 24 && ageHours < 72;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-1.5 text-xs backdrop-blur-sm">
      <span className="relative flex h-2 w-2">
        {isHealthy ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        ) : null}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            isHealthy
              ? "bg-emerald-500"
              : isStale
              ? "bg-amber-500"
              : "bg-rose-500"
          }`}
        />
      </span>

      <span className="text-slate-300 font-medium flex items-center gap-1.5">
        <span>{isHealthy ? "Webhooks en vivo" : isStale ? "Webhooks pausados" : "Sin actividad reciente"}</span>
        <span className="text-slate-500">·</span>
        <span className="font-mono text-slate-400 text-[11px]">
          #{latestOrder.wooOrderId}
        </span>
        <Badge
          variant="outline"
          className="text-[9px] font-mono uppercase px-1 py-0 text-slate-400 border-slate-700"
        >
          {latestOrder.status}
        </Badge>
        <span className="text-slate-400 text-[11px]">
          {formatTimeAgo(latestOrder.orderedAt)}
        </span>
      </span>

      <Link
        href={`/stores?store=${encodeURIComponent(storeSlug)}`}
        className="text-[11px] text-indigo-400 hover:text-indigo-300 hover:underline ml-1"
      >
        Verificar →
      </Link>
    </div>
  );
}
