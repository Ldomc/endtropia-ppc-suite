"use client";

// Endtropia Hub — Nivel 2: Reusable Channel Workspace Shell (Header, Switcher, ARIA Tabs, Sticky Save Bar)
// Follows modern-web-guidance (tabs): single-row scrollable tablist, aria-selected underline via CSS, roving tabindex

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, CheckCircle2, ChevronDown, Loader2, RotateCcw, Save } from "lucide-react";
import {
  getImplementedChannels,
  type ChannelCatalogEntry,
  type ChannelTabId,
} from "@/lib/marketplaces/channelCatalog";
import { useEnabledChannels } from "./EnabledChannelsContext";

interface ChannelWorkspaceShellProps {
  channel: ChannelCatalogEntry;
  activeTab: ChannelTabId;
  onTabChange: (tab: ChannelTabId) => void;
  onBackToHub: () => void;
  onSwitchChannel: (channelKey: string) => void;
  statusLabel: string;
  statusTone: "ok" | "warn" | "error" | "running" | "muted";
  subtitle?: string;
  enabled: boolean;
  enabledLabel: string;
  onToggleEnabled: (next: boolean) => void;
  unsavedCount: number;
  unsavedByTab: Partial<Record<ChannelTabId, number>>;
  alertTabs?: Partial<Record<ChannelTabId, boolean>>;
  isSaving: boolean;
  saveSuccess: boolean;
  onSave: () => void;
  onDiscard: () => void;
  banner?: ReactNode;
  availableChannels?: ChannelCatalogEntry[];
  children: ReactNode;
}

const STATUS_TONE_CLS: Record<ChannelWorkspaceShellProps["statusTone"], string> = {
  ok: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  warn: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  error: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  running: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  muted: "bg-muted text-muted-foreground border-border/70",
};

export function ChannelWorkspaceShell({
  channel,
  activeTab,
  onTabChange,
  onBackToHub,
  onSwitchChannel,
  statusLabel,
  statusTone,
  subtitle,
  enabled,
  enabledLabel,
  onToggleEnabled,
  unsavedCount,
  unsavedByTab,
  alertTabs,
  isSaving,
  saveSuccess,
  onSave,
  onDiscard,
  banner,
  availableChannels,
  children,
}: ChannelWorkspaceShellProps) {
  const baseId = useId();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<ChannelTabId, HTMLButtonElement | null>>>({});
  const contextChannels = useEnabledChannels();
  const switchableChannels = availableChannels ?? contextChannels ?? getImplementedChannels();

  useEffect(() => {
    if (!switcherOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) setSwitcherOpen(false);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [switcherOpen]);

  useEffect(() => {
    tabRefs.current[activeTab]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTab]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const tabs = channel.tabs;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabs.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const target = tabs[nextIdx];
    if (target) tabRefs.current[target.id]?.focus();
  };

  const activeTabId = `${baseId}-tab-${activeTab}`;

  return (
    <div className={`max-w-6xl mx-auto space-y-6 ${unsavedCount > 0 ? "pb-24" : "pb-12"}`}>
      <div className="rounded-2xl border border-border/80 bg-card shadow-sm overflow-visible">
        <div className="px-5 sm:px-6 pt-5 pb-0 space-y-3.5">
          {/* Breadcrumb + Quick Channel Switcher */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <button type="button" onClick={onBackToHub} className="hover:text-foreground transition-colors cursor-pointer font-medium">
              Marketplaces
            </button>
            <span className="opacity-50">/</span>
            <span className="font-semibold text-foreground">{channel.name}</span>

            <div ref={switcherRef} className="relative ml-1">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={switcherOpen}
                onClick={() => setSwitcherOpen((prev) => !prev)}
                className="min-h-[32px] px-2.5 rounded-lg border border-border/80 bg-background text-xs font-medium text-foreground hover:bg-muted inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Cambiar canal</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              {switcherOpen && (
                <div role="menu" className="absolute left-0 top-full mt-1.5 z-40 w-56 rounded-xl border border-border/80 bg-popover p-1.5 shadow-lg">
                  {switchableChannels.length === 0 ? (
                    <div className="px-2.5 py-2 text-[11px] text-muted-foreground">
                      No hay otros canales contratados.
                    </div>
                  ) : (
                    switchableChannels.map((item) => {
                      const current = item.key === channel.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setSwitcherOpen(false);
                            if (!current) onSwitchChannel(item.key);
                          }}
                          className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-left transition-colors cursor-pointer ${
                            current ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span className={`h-6 w-6 shrink-0 rounded-md border flex items-center justify-center text-[10px] font-bold ${item.accentClass}`}>
                              {item.shortCode}
                            </span>
                            <span className="truncate">{item.name}</span>
                          </span>
                          {current && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Title, Status Pill, Subtitle & Primary Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`h-9 w-9 shrink-0 rounded-xl border flex items-center justify-center text-xs font-bold ${channel.accentClass}`}>
                {channel.shortCode}
              </span>
              <h1 className="text-xl font-bold tracking-tight text-foreground">{channel.name}</h1>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_TONE_CLS[statusTone]}`}>
                {statusLabel}
              </span>
              {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
            </div>

            <div className="flex items-center gap-3">
              {saveSuccess && unsavedCount === 0 && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Guardado
                </span>
              )}
              <div className="inline-flex items-center gap-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  disabled={isSaving}
                  onClick={() => onToggleEnabled(!enabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                    enabled ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${enabled ? "translate-x-5" : "translate-x-0"}`} />
                </button>
                <span className="text-xs font-semibold text-foreground">{enabledLabel}</span>
              </div>
            </div>
          </div>

          {/* Single-row scrollable ARIA Tablist */}
          <div role="tablist" aria-label={`Secciones de ${channel.name}`} className="flex overflow-x-auto gap-1 border-t border-border/50 pt-1 -mx-1 px-1">
            {channel.tabs.map((tab, idx) => {
              const selected = tab.id === activeTab;
              const dirtyCount = unsavedByTab[tab.id] ?? 0;
              const hasAlert = Boolean(alertTabs?.[tab.id]);
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`${baseId}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => onTabChange(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`flex-none min-h-[44px] px-3.5 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-t-md ${
                    selected ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{tab.label}</span>
                  {dirtyCount > 0 && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/15 text-primary leading-none">
                      {dirtyCount}
                    </span>
                  )}
                  {hasAlert && dirtyCount === 0 && (
                    <span className="h-2 w-2 rounded-full bg-amber-500" aria-label="Requiere atención" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {banner}

      <div role="tabpanel" aria-labelledby={activeTabId} className="space-y-6">
        {children}
      </div>

      {unsavedCount > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="sticky bottom-4 z-30 rounded-2xl border border-slate-700/80 bg-slate-900 dark:bg-slate-950 text-white px-5 py-3.5 shadow-2xl flex flex-wrap items-center justify-between gap-3"
        >
          <span className="text-xs sm:text-sm font-medium">
            Tienes <strong className="font-bold text-indigo-300">{unsavedCount}</strong>{" "}
            {unsavedCount === 1 ? "cambio sin guardar" : "cambios sin guardar"}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onDiscard}
              className="min-h-[40px] px-4 rounded-xl border border-slate-600 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Descartar</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={onSave}
              className="min-h-[40px] px-5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>{isSaving ? "Guardando..." : "Guardar cambios"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
