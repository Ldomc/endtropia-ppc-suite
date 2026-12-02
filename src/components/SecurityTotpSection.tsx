"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, KeyRound, RefreshCw, ShieldCheck, ShieldOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyTextSafe } from "@/lib/clipboard";

interface SecurityTotpSectionProps {
  initialEnabled: boolean;
  initialEnabledAt: string | null;
  initialRemainingCodes: number;
}

export function SecurityTotpSection({
  initialEnabled,
  initialEnabledAt,
  initialRemainingCodes,
}: SecurityTotpSectionProps) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [remainingCodes, setRemainingCodes] = useState(initialRemainingCodes);
  const [enrollData, setEnrollData] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [confirmCode, setConfirmCode] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [manageCode, setManageCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  async function callMfaApi(payload: Record<string, unknown>) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        setFeedback({ text: String(json.error ?? "No se pudo completar la acción."), error: true });
        return null;
      }
      return json;
    } catch {
      setFeedback({ text: "Error de red al actualizar 2FA.", error: true });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function handleStartEnroll() {
    setRecoveryCodes(null);
    const json = await callMfaApi({ action: "enroll" });
    if (json?.secret && json?.qrDataUrl) {
      setEnrollData({ secret: String(json.secret), qrDataUrl: String(json.qrDataUrl) });
      setConfirmCode("");
    }
  }

  async function handleConfirmEnroll(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const json = await callMfaApi({ action: "confirm", code: confirmCode });
    if (json?.ok && Array.isArray(json.recoveryCodes)) {
      const codes = json.recoveryCodes.map(String);
      setEnabled(true);
      setEnrollData(null);
      setRecoveryCodes(codes);
      setRemainingCodes(codes.length);
      setConfirmCode("");
      setFeedback({ text: "2FA activado. Guarda estos códigos de recuperación en un lugar seguro." });
      router.refresh();
    }
  }

  async function handleManageAction(action: "regenerate" | "disable") {
    const json = await callMfaApi({ action, password: currentPassword, code: manageCode });
    if (!json?.ok) return;
    setCurrentPassword("");
    setManageCode("");
    if (action === "disable") {
      setEnabled(false);
      setRecoveryCodes(null);
      setRemainingCodes(0);
      setFeedback({ text: "Autenticación 2FA desactivada." });
    } else if (Array.isArray(json.recoveryCodes)) {
      const codes = json.recoveryCodes.map(String);
      setRecoveryCodes(codes);
      setRemainingCodes(codes.length);
      setFeedback({ text: "Nuevos códigos de recuperación generados (los anteriores ya no valen)." });
    }
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-border bg-card/60 p-6 shadow-sm space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Autenticación en Dos Pasos (2FA · TOTP)
            </h2>
            <p className="text-xs text-muted-foreground">
              Protege tu cuenta con Google Authenticator, Authy, 1Password o Bitwarden
            </p>
          </div>
        </div>
        <Badge variant={enabled ? "default" : "secondary"} className="font-mono text-[10px] uppercase">
          {enabled ? "2FA Activo" : "2FA Inactivo"}
        </Badge>
      </header>

      {feedback ? (
        <p
          role={feedback.error ? "alert" : "status"}
          className={`text-xs font-medium ${
            feedback.error
              ? "text-rose-600 dark:text-rose-400"
              : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {feedback.text}
        </p>
      ) : null}

      {recoveryCodes ? (
        <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-foreground">Códigos de recuperación (un solo uso)</strong>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 text-[11px]"
              onClick={async () => {
                const ok = await copyTextSafe(recoveryCodes.join("\n"));
                setFeedback({
                  text: ok ? "Códigos copiados al portapapeles." : "Cópialos manualmente.",
                  error: !ok,
                });
              }}
            >
              <Copy className="h-3 w-3" />
              <span>Copiar códigos</span>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-foreground">
            {recoveryCodes.map((c) => (
              <code key={c} className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-center">
                {c}
              </code>
            ))}
          </div>
        </div>
      ) : null}

      {!enabled && !enrollData ? (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Al activar el 2FA, después de introducir tu contraseña te pediremos un código temporal de
            6 dígitos (cada sesión válida dura 14 días).
          </p>
          <Button type="button" disabled={busy} onClick={handleStartEnroll} className="gap-1.5">
            <KeyRound className="h-4 w-4" />
            <span>Configurar 2FA con app autenticadora</span>
          </Button>
        </div>
      ) : null}

      {!enabled && enrollData ? (
        <form onSubmit={handleConfirmEnroll} className="grid gap-5 md:grid-cols-[200px_1fr] items-start">
          <div className="rounded-xl border border-border bg-white p-2 w-[200px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={enrollData.qrDataUrl} alt="Código QR para app autenticadora" className="h-[184px] w-[184px]" />
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5 text-xs">
              <p className="font-medium text-foreground">1. Escanea el código QR o introduce la clave manual:</p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="rounded-lg border border-border bg-muted px-2.5 py-1 font-mono text-[11px] text-foreground break-all">
                  {enrollData.secret}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 text-[11px]"
                  onClick={() => void copyTextSafe(enrollData.secret)}
                >
                  <Copy className="h-3 w-3" />
                  <span>Copiar clave</span>
                </Button>
              </div>
            </div>
            <div className="max-w-xs space-y-1.5">
              <label htmlFor="totp-confirm" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                2. Código de 6 dígitos generado
              </label>
              <Input
                id="totp-confirm"
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                spellCheck={false}
                maxLength={8}
                placeholder="123456"
                value={confirmCode}
                onChange={(e) => setConfirmCode(e.target.value)}
                className="font-mono tracking-widest"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={busy}>
                {busy ? "Activando..." : "Confirmar y activar 2FA"}
              </Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => setEnrollData(null)}>
                Cancelar
              </Button>
            </div>
          </div>
        </form>
      ) : null}

      {enabled ? (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Códigos de recuperación restantes:{" "}
            <strong className="font-mono text-foreground">{remainingCodes}</strong>
            {initialEnabledAt ? ` · Activado el ${new Date(initialEnabledAt).toLocaleDateString("es-ES")}` : ""}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 max-w-xl">
            <div>
              <label htmlFor="mfa-current-pw" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Contraseña actual
              </label>
              <Input
                id="mfa-current-pw"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="mfa-manage-code" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Código 2FA (o recuperación)
              </label>
              <Input
                id="mfa-manage-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                spellCheck={false}
                placeholder="123456"
                value={manageCode}
                onChange={(e) => setManageCode(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy || !currentPassword || !manageCode}
              onClick={() => handleManageAction("regenerate")}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Regenerar códigos de recuperación</span>
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busy || !currentPassword || !manageCode}
              onClick={() => handleManageAction("disable")}
              className="gap-1.5 text-xs"
            >
              <ShieldOff className="h-3.5 w-3.5" />
              <span>Desactivar 2FA</span>
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
