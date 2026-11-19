"use client";

import {
  CalendarDays,
  ChevronDown,
  Compass,
  MapPin,
  Smartphone,
} from "lucide-react";
import { CityDistributionSection } from "@/components/CityDistributionSection";
import { DeviceAnalyticsSection } from "@/components/DeviceAnalyticsSection";
import { OrdersHeatmapSection } from "@/components/OrdersHeatmapSection";
import { Button } from "@/components/ui/button";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import type { AdvancedInsightsData } from "@/types/domain";

interface AdvancedInsightsSectionProps {
  insights: AdvancedInsightsData;
}

type InsightTab = "heatmap" | "cities" | "devices";

export function AdvancedInsightsSection({
  insights,
}: AdvancedInsightsSectionProps) {
  const [activeTab, setActiveTab] = usePersistentState<InsightTab>(
    "et_insights_active_tab",
    "heatmap"
  );
  const [isOpen, setIsOpen] = usePersistentState<boolean>(
    "et_section_insights_open",
    true
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      {/* Header with Title, Segmented Tabs, and Collapsible Toggle */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Inteligencia de Pedidos & Comportamiento
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Control Tabs (solo iconos con tooltip) */}
          {isOpen ? (
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
              <Button
                type="button"
                variant={activeTab === "heatmap" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("heatmap")}
                className={`h-7 w-7 p-0 ${
                  activeTab === "heatmap"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Horarios & 30d (Patrones de compra)"
                aria-label="Horarios & 30d (Patrones de compra)"
              >
                <CalendarDays className="h-3.5 w-3.5" />
              </Button>

              <Button
                type="button"
                variant={activeTab === "cities" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("cities")}
                className={`h-7 w-7 p-0 ${
                  activeTab === "cities"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Ciudades compradoras"
                aria-label="Ciudades compradoras"
              >
                <MapPin className="h-3.5 w-3.5" />
              </Button>

              <Button
                type="button"
                variant={activeTab === "devices" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("devices")}
                className={`h-7 w-7 p-0 ${
                  activeTab === "devices"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Distribución por dispositivos"
                aria-label="Distribución por dispositivos"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : null}

          {/* Collapsible toggle */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5 px-2.5 border-border bg-card shadow-xs"
          >
            <span>{isOpen ? "Ocultar" : "Ver"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                }`}
            />
          </Button>
        </div>
      </header>

      {/* Tab Panels */}
      {isOpen ? (
        <div>
          {activeTab === "heatmap" ? (
            <OrdersHeatmapSection
              heatmap={insights.heatmap}
              daily={insights.daily}
            />
          ) : activeTab === "cities" ? (
            <CityDistributionSection cities={insights.cities} />
          ) : (
            <DeviceAnalyticsSection devices={insights.devices} />
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>{insights.daily.length} días analizados · {insights.cities.length} ciudades compradoras · {insights.devices.length} canales de dispositivo</span>
          <span className="text-[11px] text-indigo-500">Haz clic en &quot;Ver&quot; para desplegar análisis</span>
        </div>
      )}
    </section>
  );
}