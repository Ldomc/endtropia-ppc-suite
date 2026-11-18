"use client";

import { useEffect, useState } from "react";
import { Check, Edit2, Percent, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommissionEditDialog } from "@/components/CommissionEditDialog";
import { DEFAULT_GATEWAY_COMMISSIONS } from "@/lib/metrics/commissions";
import type { CustomGatewayFee } from "@/types/domain";

interface StoreGatewayCommissionsCardProps {
  storeId: string;
  canEdit: boolean;
  initialCommissions?: Record<string, CustomGatewayFee>;
}

export function StoreGatewayCommissionsCard({
  storeId,
  canEdit,
  initialCommissions = {},
}: StoreGatewayCommissionsCardProps) {
  const [commissions, setCommissions] =
    useState<Record<string, CustomGatewayFee>>(initialCommissions);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<string>("");
  const [editingData, setEditingData] = useState<CustomGatewayFee | null>(null);

  useEffect(() => {
    setCommissions(initialCommissions);
  }, [initialCommissions]);

  const allGatewayKeys = Array.from(
    new Set([...Object.keys(DEFAULT_GATEWAY_COMMISSIONS), ...Object.keys(commissions)])
  );

  function openNewDialog() {
    setEditingKey("");
    setEditingData(null);
    setDialogOpen(true);
  }

  function openEditDialog(key: string) {
    const current = commissions[key] ?? DEFAULT_GATEWAY_COMMISSIONS[key];
    setEditingKey(key);
    setEditingData(
      current
        ? {
            label: current.label ?? key,
            percentRate: current.percentRate,
            fixedFeeEur: current.fixedFeeEur,
          }
        : null
    );
    setDialogOpen(true);
  }

  function handleSaveCommission(key: string, fee: CustomGatewayFee) {
    const updated = { ...commissions, [key]: fee };
    setCommissions(updated);
    void persistCommissions(updated);
  }

  function handleReset(key: string) {
    const updated = { ...commissions };
    delete updated[key];
    setCommissions(updated);
    void persistCommissions(updated);
  }

  async function persistCommissions(data: Record<string, CustomGatewayFee>) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/commissions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commissions: data }),
      });
      if (!res.ok) {
        setFeedback("Error al guardar las comisiones.");
      } else {
        setFeedback("Comisiones actualizadas correctamente.");
      }
    } catch {
      setFeedback("Error de red al guardar comisiones.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
            <Percent className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>Comisiones de Pasarelas de Pago</span>
              <Badge variant="outline" className="text-[10px] font-mono text-muted-foreground">
                Tasas Negociadas
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Configura tus costes reales acordados con cada entidad para calcular comisiones exactas en Rendimiento.
            </p>
          </div>
        </div>

        {canEdit ? (
          <Button
            type="button"
            size="sm"
            onClick={openNewDialog}
            className="gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Añadir pasarela</span>
          </Button>
        ) : null}
      </header>

      {feedback ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-200">
          <Check className="h-3.5 w-3.5" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/60 text-muted-foreground">
              <th className="py-2.5 px-3 font-medium">Pasarela</th>
              <th className="py-2.5 px-3 font-medium">Comisión %</th>
              <th className="py-2.5 px-3 font-medium">Fijo por pedido</th>
              <th className="py-2.5 px-3 font-medium">Estado</th>
              {canEdit ? <th className="py-2.5 px-3 font-medium text-right">Acciones</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {allGatewayKeys.map((key) => {
              const custom = commissions[key];
              const isCustom = Boolean(custom);
              const active = custom ?? DEFAULT_GATEWAY_COMMISSIONS[key];
              if (!active) return null;

              return (
                <tr key={key} className="hover:bg-muted/40 transition-colors">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-foreground">{active.label ?? key}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{key}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-medium text-foreground">
                    {(active.percentRate * 100).toFixed(2)} %
                  </td>
                  <td className="py-2.5 px-3 font-mono font-medium text-foreground">
                    {active.fixedFeeEur > 0 ? `${active.fixedFeeEur.toFixed(2)} €` : "0,00 €"}
                  </td>
                  <td className="py-2.5 px-3">
                    {isCustom ? (
                      <Badge variant="success" className="text-[10px] px-1.5 py-0 font-mono">
                        Personalizado
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono text-muted-foreground">
                        Estándar
                      </Badge>
                    )}
                  </td>
                  {canEdit ? (
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(key)}
                          className="h-7 px-2 text-xs"
                          title="Editar tasa"
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        {isCustom ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleReset(key)}
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                            title={DEFAULT_GATEWAY_COMMISSIONS[key] ? "Restablecer a estándar" : "Eliminar"}
                          >
                            {DEFAULT_GATEWAY_COMMISSIONS[key] ? (
                              <RotateCcw className="h-3 w-3" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <CommissionEditDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingKey={editingKey}
        initialData={editingData}
        onSave={handleSaveCommission}
        saving={saving}
      />
    </section>
  );
}
