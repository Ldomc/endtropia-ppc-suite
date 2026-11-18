"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CustomGatewayFee } from "@/types/domain";

interface CommissionEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingKey: string;
  initialData?: CustomGatewayFee | null;
  onSave: (key: string, fee: CustomGatewayFee) => void;
  saving?: boolean;
}

export function CommissionEditDialog({
  open,
  onOpenChange,
  editingKey,
  initialData,
  onSave,
  saving = false,
}: CommissionEditDialogProps) {
  const [formKey, setFormKey] = useState("");
  const [formLabel, setFormLabel] = useState("");
  const [formPercent, setFormPercent] = useState("");
  const [formFixed, setFormFixed] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFormKey(editingKey);
      setFormLabel(initialData?.label ?? editingKey);
      setFormPercent(
        initialData?.percentRate !== undefined
          ? String((initialData.percentRate * 100).toFixed(2))
          : "1.00"
      );
      setFormFixed(
        initialData?.fixedFeeEur !== undefined
          ? String(initialData.fixedFeeEur.toFixed(2))
          : "0.00"
      );
      setError(null);
    }
  }, [open, editingKey, initialData]);

  function handleSubmit() {
    const key = (editingKey || formKey).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!key) {
      setError("El identificador de la pasarela es obligatorio (ej. redsys, klarna).");
      return;
    }
    const pct = parseFloat(formPercent);
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      setError("El porcentaje debe ser un valor entre 0 y 100.");
      return;
    }
    const fixed = parseFloat(formFixed);
    if (Number.isNaN(fixed) || fixed < 0) {
      setError("La tarifa fija debe ser igual o superior a 0.");
      return;
    }

    onSave(key, {
      label: formLabel.trim() || key,
      percentRate: pct / 100,
      fixedFeeEur: fixed,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingKey ? `Editar comisión (${formLabel || editingKey})` : "Añadir pasarela"}
          </DialogTitle>
          <DialogDescription>
            Introduce el porcentaje variable y el fijo por pedido acordado con tu entidad.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 py-2 text-xs">
          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-destructive">
              {error}
            </div>
          ) : null}

          {!editingKey ? (
            <div>
              <label className="block font-medium text-muted-foreground mb-1">
                Identificador / Clave interna
              </label>
              <Input
                value={formKey}
                onChange={(e) => setFormKey(e.target.value)}
                placeholder="ej: bizum, klarna, redsys"
              />
            </div>
          ) : null}

          <div>
            <label className="block font-medium text-muted-foreground mb-1">Nombre visible</label>
            <Input
              value={formLabel}
              onChange={(e) => setFormLabel(e.target.value)}
              placeholder="Redsys Tarjeta, Bizum, SeQura..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-muted-foreground mb-1">Tasa variable (%)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formPercent}
                onChange={(e) => setFormPercent(e.target.value)}
                placeholder="0.70"
              />
            </div>

            <div>
              <label className="block font-medium text-muted-foreground mb-1">Fijo por pedido (€)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={formFixed}
                onChange={(e) => setFormFixed(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={saving} className="gap-1.5">
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Guardando..." : "Guardar comisión"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
