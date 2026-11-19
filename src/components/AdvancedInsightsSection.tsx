"use client";

import { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Compass,
  MapPin,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CityDistributionSection } from "@/components/CityDistributionSection";
import { DeviceAnalyticsSection } from "@/components/DeviceAnalyticsSection";
import { OrdersHeatmapSection } from "@/components/OrdersHeatmapSection";
import { Button } from "@/components/ui/button";
import type { AdvancedInsightsData } from "@/types/domain";

interface AdvancedInsightsSectionProps {
  insights: AdvancedInsightsData;
}

type InsightTab = "heatmap" | "cities" | "devices";

export function AdvancedInsightsSection({
  insights,
}: AdvancedInsightsSectionProps) {
  const [activeTab, setActiveTab] = useState<InsightTab>("heatmap");
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      {/* Header with Title, Segmented Tabs, and Collapsible Toggle */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>Inteligencia de Pedidos & Comportamiento</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-2.5 w-2.5" />
                <span>Insights</span>
              </span>
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Patrones horarios de compra, calendario diario, ciudades y hábitos por dispositivo
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Control Tabs (visible only when open) */}
          {isOpen ? (
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
              <Button
                type="button"
                variant={activeTab === "heatmap" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("heatmap")}
                className={`h-7 px-2.5 text-xs gap-1.5 ${
                  activeTab === "heatmap"
                    ? "bg-background text-foreground shadow-xs font-medium"
                    : "text-muted-foreground"
                }`}
              >
                <CalendarDays className="h-3 w-3" />
                <span>Horarios & 30d</span>
              </Button>

              <Button
                type="button"
                variant={activeTab === "cities" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("cities")}
                className={`h-7 px-2.5 text-xs gap-1.5 ${
                  activeTab === "cities"
                    ? "bg-background text-foreground shadow-xs font-medium"
                    : "text-muted-foreground"
                }`}
              >
                <MapPin className="h-3 w-3" />
                <span>Ciudades</span>
              </Button>

              <Button
                type="button"
                variant={activeTab === "devices" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("devices")}
                className={`h-7 px-2.5 text-xs gap-1.5 ${
                  activeTab === "devices"
                    ? "bg-background text-foreground shadow-xs font-medium"
                    : "text-muted-foreground"
                }`}
              >
                <Smartphone className="h-3 w-3" />
                <span>Dispositivos</span>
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
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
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