import Link from "next/link";
import { formatTimeAgo } from "@/lib/format";

interface WebhookHealthBadgeProps {
  storeSlug: string;
  latestOrder: {
    wooOrderId: number;
    status: string;
    orderedAt: string;
  } | null;
  hideLink?: boolean;
}

export function WebhookHealthBadge({
  storeSlug,
  latestOrder,
  hideLink = false,
}: WebhookHealthBadgeProps) {
  if (!latestOrder) {
    return (
      <Link
        href={`/stores?store=${encodeURIComponent(storeSlug)}`}
        className="group inline-flex items-center gap-2 rounded-xl border border-border bg-card/50 px-3 py-1.5 text-xs text-muted-foreground hover:border-border hover:text-foreground transition-colors"
      >
        <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />
        <span>Sin pedidos registrados</span>
        {!hideLink ? (
          <span className="text-[11px] text-indigo-500 dark:text-indigo-400 group-hover:underline">
            Configurar →
          </span>
        ) : null}
      </Link>
    );
  }

  const ageHours =
    (Date.now() - new Date(latestOrder.orderedAt).getTime()) / 3_600_000;
  const isHealthy = ageHours < 24;
  const isStale = ageHours >= 24 && ageHours < 72;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-1.5 text-xs backdrop-blur-sm">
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

      <span className="text-foreground font-medium flex items-center gap-1.5">
        <span>
          {isHealthy
            ? "Webhooks activos"
            : isStale
            ? "Webhooks pausados"
            : "Sin actividad reciente"}
        </span>
        <span className="text-muted-foreground">·</span>
        <span className="text-muted-foreground text-[11px]">
          Último pedido{" "}
          <strong className="font-mono text-foreground font-semibold">
            #{latestOrder.wooOrderId}
          </strong>{" "}
          ({formatTimeAgo(latestOrder.orderedAt)})
        </span>
      </span>

      {!hideLink ? (
        <Link
          href={`/stores?store=${encodeURIComponent(storeSlug)}#connection-settings`}
          className="text-[11px] text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:underline ml-1"
        >
          Ajustes →
        </Link>
      ) : null}
    </div>
  );
}
