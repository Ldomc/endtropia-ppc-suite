"use client";

import { useId, useRef, useState } from "react";
import { Calculator, Plus, X } from "lucide-react";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { Button } from "@/components/ui/button";
import type { ChannelExpense } from "@/types/domain";

export interface ExpenseDialogProps {
  storeId: string;
  storeName: string;
  availableChannels?: string[];
  initialExpense?: ChannelExpense | null;
  trigger?: React.ReactNode;
}

export function ExpenseDialog({
  storeId,
  storeName,
  availableChannels = [],
  initialExpense = null,
  trigger,
}: ExpenseDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const isEdit = Boolean(initialExpense);

  function openModal() {
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  function closeModal() {
    setIsOpen(false);
    dialogRef.current?.close();
  }

  return (
    <>
      {trigger ? (
        <span onClick={openModal} className="inline-flex cursor-pointer">
          {trigger}
        </span>
      ) : (
        <Button
          type="button"
          size="sm"
          onClick={openModal}
          className="gap-1.5 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Registrar gasto</span>
        </Button>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl backdrop-blur-md"
      >
        <header className="mb-4 flex items-center justify-between gap-4 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <h3 id={titleId} className="text-base font-semibold text-foreground">
                {isEdit ? "Editar Gasto Mensual" : "Registrar Gasto de Canal"}
              </h3>
              <p className="text-xs text-muted-foreground">Tienda: {storeName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {isOpen ? (
          <ExpenseForm
            storeId={storeId}
            availableChannels={availableChannels}
            initialExpense={initialExpense}
            onClose={closeModal}
          />
        ) : null}
      </dialog>
    </>
  );
}
