"use client";

import Link from "next/link";
import { AlertTriangle, Inbox, Scale, Store } from "lucide-react";

interface MarketplaceOpsBridgeBarProps {
  current: "marketplaces" | "orders" | "reconciliation";
  storeSlug: string;
  insufficientStockOrdersCount?: number;
}

export function MarketplaceOpsBridgeBar({
  current,
  storeSlug,
  insufficientStockOrdersCount = 0,
}: MarketplaceOpsBridgeBarProps) {
  const qs = `?store=${encodeURIComponent(storeSlug)}`;

  const items = [
    {
      id: "marketplaces" as const,
      href: `/marketplaces${qs}`,
      label: "Canales Marketplaces",
      icon: Store,
      badge: 0,
    },
    {
      id: "orders" as const,
      href: `/orders?tab=marketplaces&store=${encodeURIComponent(storeSlug)}`,
      label: "Pedidos Marketplaces",
      icon: Inbox,
      badge: insufficientStockOrdersCount,
    },
    {
      id: "reconciliation" as const,
      href: `/reconciliation${qs}`,
      label: "Conciliación Stock",
      icon: Scale,
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Puentes operativos de marketplaces"
      className="flex flex-wrap items-center gap-2"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isCurrent = item.id === current;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isCurrent ? "page" : undefined}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              isCurrent
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border/80 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{item.label}</span>
            {item.badge > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-2.5 w-2.5" />
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
