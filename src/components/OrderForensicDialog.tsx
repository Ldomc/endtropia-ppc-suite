"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Phone, ShieldAlert, X } from "lucide-react";
import { OrderCommercialTab } from "@/components/OrderCommercialTab";
import { OrderSecurityTab } from "@/components/OrderSecurityTab";
import { Badge } from "@/components/ui/badge";
import type { IdentityCoherenceAudit } from "@/lib/fraud/fraudAuditor";
import type { LinkedOrder } from "@/lib/fraud/identityMatching";
import type { LeadStatus, OrderRecord } from "@/types/domain";

interface ForensicPayload {
  order: OrderRecord;
  relatedOrders: LinkedOrder<OrderRecord>[];
  audit: IdentityCoherenceAudit;
  succeededOrder: OrderRecord | null;
}

interface OrderForensicDialogProps {
  orderId: number | null;
  storeId: string;
  storeName: string;
  canEdit: boolean;
  initialTab?: TabId;
  onClose: () => void;
  onCrmUpdated: (
    orderId: number,
    status: LeadStatus,
    notes: string | null
  ) => void;
}

type TabId = "commercial" | "security";

export function OrderForensicDialog({
  orderId,
  storeId,
  storeName,
  canEdit,
  initialTab = "commercial",
  onClose,
  onCrmUpdated,
}: OrderForensicDialogProps) {
  const titleId = useId();
  const commercialTabId = useId();
  const securityTabId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    commercial: null,
    security: null,
  });

  const [activeTab, setActiveTab] = useState<TabId>("commercial");
  const [data, setData] = useState<ForensicPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // modern-web-guidance (dialog): pointer-bounds light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (orderId === null) {
      if (dialog.open) dialog.close();
      return;
    }

    if (!dialog.open) dialog.showModal();
    setActiveTab(initialTab);
    setData(null);
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    fetch(
      `/api/orders/${orderId}/forensics?store_id=${encodeURIComponent(storeId)}`,
      {
        signal: controller.signal,
      }
    )
      .then(async (res) => {
        const json = (await res.json()) as ForensicPayload & { error?: string };
        if (!res.ok) throw new Error(json.error ?? "Error cargando expediente.");
        setData(json);
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [orderId, storeId, initialTab]);

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: TabId = activeTab === "commercial" ? "security" : "commercial";
    setActiveTab(next);
    tabRefs.current[next]?.focus();
  }

  return (
    /* modern-web-guidance (dialog): native modal, no role="dialog" or aria-modal */
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: "any" } as Record<string, string>)}
      className="w-full max-w-4xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl backdrop-blur-md"
    >
      <header className="mb-4 flex items-center justify-between gap-4 border-b border-border/80 pb-3">
        <div>
          <h3 id={titleId} className="text-base font-semibold text-foreground flex items-center gap-2">
            <span>
              {data
                ? `Expediente Pedido #${data.order.woo_order_id}`
                : "Expediente Forense & Rescate"}
            </span>
            {data ? (
              <Badge variant="outline" className="font-mono text-[10px]">
                {data.order.first_platform}
              </Badge>
            ) : null}
          </h3>
          <p className="text-xs text-muted-foreground">
            {storeName} · Auditoría de identidad histórica, Trust Score y CRM comercial
          </p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar expediente"
          className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      {/* modern-web-guidance (tabs): role="tablist", type="button", aria-selected, no aria-controls */}
      <div
        role="tablist"
        aria-label="Vistas del expediente"
        onKeyDown={handleTabKeyDown}
        className="mb-4 flex gap-4 border-b border-border"
      >
        <button
          ref={(el) => {
            tabRefs.current.commercial = el;
          }}
          id={commercialTabId}
          type="button"
          role="tab"
          aria-selected={activeTab === "commercial"}
          tabIndex={activeTab === "commercial" ? 0 : -1}
          onClick={() => setActiveTab("commercial")}
          className="inline-flex items-center gap-1.5 px-1 pb-2.5 text-xs text-muted-foreground transition hover:text-foreground aria-selected:text-foreground"
        >
          <Phone className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
          <span>Rescate Comercial</span>
        </button>
        <button
          ref={(el) => {
            tabRefs.current.security = el;
          }}
          id={securityTabId}
          type="button"
          role="tab"
          aria-selected={activeTab === "security"}
          tabIndex={activeTab === "security" ? 0 : -1}
          onClick={() => setActiveTab("security")}
          className="inline-flex items-center gap-1.5 px-1 pb-2.5 text-xs text-muted-foreground transition hover:text-foreground aria-selected:text-foreground"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
          <span>Seguridad Forense</span>
          {data ? (
            <Badge
              variant={data.audit.trustScore >= 70 ? "success" : "destructive"}
              className="px-1.5 py-0 font-mono text-[9px]"
            >
              {data.audit.trustScore}%
            </Badge>
          ) : null}
        </button>
      </div>

      {loading ? (
        <p className="py-12 text-center text-xs text-slate-400 animate-pulse">
          Auditando historial de identidad y clustering multi-vector...
        </p>
      ) : error ? (
        <p role="alert" className="py-8 text-center text-xs text-rose-300 font-medium">
          {error}
        </p>
      ) : data ? (
        <>
          <div
            role="tabpanel"
            aria-labelledby={commercialTabId}
            hidden={activeTab !== "commercial"}
          >
            <div className="pt-1">
              <OrderCommercialTab
                order={data.order}
                storeName={storeName}
                canEdit={canEdit}
                onSaved={(status, notes) => {
                  setData((prev) =>
                    prev
                      ? {
                          ...prev,
                          order: {
                            ...prev.order,
                            lead_status: status,
                            crm_notes: notes,
                          },
                        }
                      : null
                  );
                  onCrmUpdated(data.order.id, status, notes);
                }}
              />
            </div>
          </div>

          <div
            role="tabpanel"
            aria-labelledby={securityTabId}
            hidden={activeTab !== "security"}
          >
            <div className="pt-1">
              <OrderSecurityTab
                currentOrder={data.order}
                audit={data.audit}
                relatedOrders={data.relatedOrders}
                succeededOrder={data.succeededOrder}
              />
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
