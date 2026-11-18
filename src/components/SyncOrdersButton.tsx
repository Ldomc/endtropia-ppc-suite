"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SyncOrdersButtonProps {
  storeId: string;
  className?: string;
  variant?: "outline" | "default";
}

export function SyncOrdersButton({
  storeId,
  className = "",
  variant = "outline",
}: SyncOrdersButtonProps) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSync() {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/sync-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxPages: 5 }),
      });
      const json = (await res.json()) as { processed?: number; error?: string };
      if (!res.ok) {
        setFeedback(json.error ?? "Error al sincronizar");
      } else {
        setFeedback(`${json.processed ?? 0} pedidos actualizados`);
        router.refresh();
      }
    } catch {
      setFeedback("Error de conexión");
    } finally {
      setSyncing(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant={variant}
        size="sm"
        disabled={syncing}
        onClick={handleSync}
        className={`gap-1.5 text-xs ${className}`}
      >
        <RefreshCw
          className={`h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 ${
            syncing ? "animate-spin" : ""
          }`}
        />
        <span>{syncing ? "Sincronizando..." : "Actualizar pedidos (WooCommerce)"}</span>
      </Button>
      {feedback ? (
        <span className="text-[11px] font-mono text-muted-foreground animate-in fade-in">
          {feedback}
        </span>
      ) : null}
    </div>
  );
}
