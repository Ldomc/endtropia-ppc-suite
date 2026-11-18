"use client";

import { HelpCircle, Monitor, Smartphone, Tablet } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { DeviceMetricRow } from "@/types/domain";

interface DeviceAnalyticsSectionProps {
  devices: DeviceMetricRow[];
}

function getDeviceMeta(rawDevice: string) {
  const norm = rawDevice.toLowerCase().trim();
  if (norm === "mobile" || norm === "móvil" || norm === "movil") {
    return {
      label: "Móvil / Smartphone",
      icon: Smartphone,
      accent: "text-emerald-500",
      barBg: "bg-emerald-500",
    };
  }
  if (norm === "desktop" || norm === "escritorio" || norm === "ordenador") {
    return {
      label: "Escritorio / PC",
      icon: Monitor,
      accent: "text-indigo-500",
      barBg: "bg-indigo-500",
    };
  }
  if (norm === "tablet") {
    return {
      label: "Tablet",
      icon: Tablet,
      accent: "text-sky-500",
      barBg: "bg-sky-500",
    };
  }
  return {
    label: norm.length > 0 ? norm : "Sin especificar",
    icon: HelpCircle,
    accent: "text-muted-foreground",
    barBg: "bg-muted-foreground",
  };
}

export function DeviceAnalyticsSection({ devices }: DeviceAnalyticsSectionProps) {
  if (devices.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
        <Smartphone className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />
        <p>Sin datos de dispositivos en los pedidos de este periodo.</p>
        <p className="mt-1 text-[11px]">
          Los pedidos capturan automáticamente el user-agent y viewport del comprador.
        </p>
      </div>
    );
  }

  const maxRevenue = Math.max(...devices.map((d) => d.paidRevenue), 1);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <Smartphone className="h-3.5 w-3.5 text-indigo-500" />
          <span>Distribución de compras y facturación según el tipo de dispositivo</span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {devices.map((deviceRow, index) => {
          const meta = getDeviceMeta(deviceRow.device);
          const Icon = meta.icon;
          const share = deviceRow.sharePct ?? 0;
          const isDominant = index === 0 && share > 0;
          const closeRatePct =
            deviceRow.totalOrders > 0
              ? (deviceRow.paidOrders / deviceRow.totalOrders) * 100
              : 0;

          return (
            <div
              key={`${deviceRow.device}-${index}`}
              className={`relative overflow-hidden rounded-xl border bg-card p-4 transition-all duration-200 hover:shadow-md ${
                isDominant
                  ? "border-emerald-500/40 shadow-xs"
                  : "border-border/80 hover:border-border"
              }`}
            >
              {/* Header: Icon + Device Label + Dominant Badge */}
              <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg bg-muted ${meta.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-foreground">
                    {meta.label}
                  </span>
                </div>
                {isDominant ? (
                  <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                    Canal dominante
                  </span>
                ) : null}
              </div>

              {/* Share & Progress Bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-muted-foreground text-[11px]">
                    Cuota de facturación:
                  </span>
                  <span className="font-bold text-foreground">
                    {share}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted/80">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(4, (deviceRow.paidRevenue / maxRevenue) * 100)
                      )}%`,
                    }}
                    className={`h-full rounded-full transition-all duration-500 ${meta.barBg}`}
                  />
                </div>
              </div>

              {/* Stats Grid: Cobrado, Pedidos, Tasa de Cierre, AOV */}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border/50 pt-2.5 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Cobrado
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatEur(deviceRow.paidRevenue, true)}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Ticket Medio
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatEur(deviceRow.aov)}
                  </span>
                </div>

                <div className="mt-1">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Pedidos Cobrados
                  </span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{deviceRow.paidOrders}</strong> de {deviceRow.totalOrders}
                  </span>
                </div>

                <div className="mt-1 text-right">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Tasa de Cierre
                  </span>
                  <span className="text-foreground font-medium">
                    {closeRatePct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}