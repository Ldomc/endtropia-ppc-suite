"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MfaVerifyFormProps {
  email: string;
}

export function MfaVerifyForm({ email }: MfaVerifyFormProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/mfa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        nextPath?: string;
        expired?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Código inválido.");
        if (json.expired) {
          setTimeout(() => router.push("/login"), 1200);
        }
        return;
      }
      router.push(json.nextPath ?? "/");
      router.refresh();
    } catch {
      setError("Error de red al verificar el código.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
        <span className="text-muted-foreground">Cuenta: </span>
        <strong className="font-mono text-foreground">{email}</strong>
      </div>

      <div>
        <label
          htmlFor="mfa-code"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {recoveryMode ? "Código de recuperación (XXXX-XXXX)" : "Código de 6 dígitos"}
        </label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="mfa-code"
            name="code"
            type="text"
            required
            autoFocus
            autoComplete={recoveryMode ? "off" : "one-time-code"}
            inputMode={recoveryMode ? "text" : "numeric"}
            spellCheck={false}
            enterKeyHint="done"
            maxLength={recoveryMode ? 16 : 8}
            placeholder={recoveryMode ? "ABCD-EFGH" : "123456"}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="pl-9 text-sm font-mono tracking-widest"
          />
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={verifying}
        className="w-full h-10 text-sm font-medium shadow-md shadow-indigo-600/25"
      >
        {verifying ? "Verificando código..." : "Verificar y entrar"}
      </Button>

      <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground border-t border-border">
        <button
          type="button"
          onClick={() => {
            setRecoveryMode((prev) => !prev);
            setCode("");
            setError(null);
          }}
          className="hover:text-foreground hover:underline"
        >
          {recoveryMode ? "Usar app autenticadora" : "Usar código de recuperación"}
        </button>
        <Link href="/login" className="hover:text-foreground hover:underline">
          Volver al login
        </Link>
      </div>
    </form>
  );
}
