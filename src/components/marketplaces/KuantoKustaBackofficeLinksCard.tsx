"use client";

// Endtropia Hub — Direct KuantoKusta Seller Portal Deep-Links Card
// Mirrors MiraklBackofficeLinksCard layout using official seller.kuantokusta.pt routes

import { ExternalLink } from "lucide-react";

interface ShortcutLink {
  id: string;
  label: string;
  href: string;
}

const OPERATIVA_LINKS: ShortcutLink[] = [
  { id: "dashboard", label: "Dashboard", href: "https://seller.kuantokusta.pt/dashboard" },
  { id: "products", label: "Productos", href: "https://seller.kuantokusta.pt/products-management/products" },
  { id: "orders", label: "Pedidos", href: "https://seller.kuantokusta.pt/orders-management/orders" },
  { id: "messages", label: "Mensajes", href: "https://seller.kuantokusta.pt/customer-support/messages" },
  { id: "following", label: "Seguimiento soporte", href: "https://seller.kuantokusta.pt/customer-support/following" },
];

const LOGISTICA_CUENTA_LINKS: ShortcutLink[] = [
  { id: "cumulative", label: "Envíos acumulados", href: "https://seller.kuantokusta.pt/expedition/cumulative-shippings" },
  { id: "shipping-time", label: "Tiempos de envío", href: "https://seller.kuantokusta.pt/expedition/shipping-time" },
  { id: "account", label: "Mi cuenta", href: "https://seller.kuantokusta.pt/account/account" },
];

function ShortcutGroup({ title, items }: { title: string; items: ShortcutLink[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-border/70 bg-background hover:bg-muted/60 hover:border-primary/40 text-xs font-medium text-foreground inline-flex items-center gap-1.5 transition-colors"
          >
            <span>{item.label}</span>
            <ExternalLink className="h-3 w-3 text-muted-foreground" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function KuantoKustaBackofficeLinksCard() {
  return (
    <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
        <h3 className="text-sm font-semibold text-foreground">Accesos directos · KuantoKusta</h3>
        <span className="text-[11px] font-mono text-muted-foreground">https://seller.kuantokusta.pt</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ShortcutGroup title="Operativa y Catálogo" items={OPERATIVA_LINKS} />
        <ShortcutGroup title="Envíos y Cuenta" items={LOGISTICA_CUENTA_LINKS} />
      </div>
    </div>
  );
}
