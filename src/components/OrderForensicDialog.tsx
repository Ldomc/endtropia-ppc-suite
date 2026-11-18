"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Phone, ShieldAlert, X } from "lucide-react";
import { OrderCommercialTab } from "@/components/OrderCommercialTab";
import { OrderSecurityTab } from "@/components/OrderSecurityTab";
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
  onClose: () => void;
  onCrmUpdated: (orderId: number, status: LeadStatus, notes: string | null) => void;
}

type TabId = "commercial" | "security";

export function OrderForensicDialog({
  orderId,
  storeId,
  storeName,
  canEdit,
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
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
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
    setActiveTab("commercial");
    setData(null);
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    fetch(`/api/orders/${orderId}/forensics?store_id=${encodeURIComponent(storeId)}`, {
      signal: controller.signal,
    })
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
  }, [orderId, storeId]);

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
      className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
    >
      <header className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 id={titleId} className="text-base font-semibold text-white">
            {data ? `Expediente Pedido #${data.order.woo_order_id}` : "Expediente Forense & Rescate"}
          </h3>
          <p className="text-xs text-slate-400">
            {storeName} · Auditoría de identidad histórica y CRM comercial
          </p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar expediente"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      {/* modern-web-guidance (tabs): role="tablist", type="button", aria-selected, no aria-controls */}
      <div
        role="tablist"
        aria-label="Vistas del expediente"
        onKeyDown={handleTabKeyDown}
        className="mb-4 flex gap-4 border-b border-slate-800"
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
          className="inline-flex items-center gap-1.5 px-1 pb-2.5 text-xs text-slate-300 transition hover:text-white aria-selected:text-white"
        >
          <Phone className="h-3.5 w-3.5 text-amber-400" />
          Rescate Comercial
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
          className="inline-flex items-center gap-1.5 px-1 pb-2.5 text-xs text-slate-300 transition hover:text-white aria-selected:text-white"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
          Seguridad Forense
          {data ? (
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
              {data.audit.trustScore}%
            </span>
          ) : null}
        </button>
      </div>

      {loading ? (
        <p className="py-10 text-center text-xs text-slate-400">
          Auditando historial de identidad...
        </p>
      ) : error ? (
        <p role="alert" className="py-8 text-center text-xs text-rose-300">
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
                      ? { ...prev, order: { ...prev.order, lead_status: status, crm_notes: notes } }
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
