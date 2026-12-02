"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogOut, Store } from "lucide-react";
import { signOutToLoginAction } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AcceptInviteFormProps {
  token: string;
  email: string;
  storeName: string;
  role: string;
  existingAccount: boolean;
  loggedInAsInvited: boolean;
  currentSessionEmail: string | null;
}

export function AcceptInviteForm({
  token,
  email,
  storeName,
  role,
  existingAccount,
  loggedInAsInvited,
  currentSessionEmail,
}: AcceptInviteFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (existingAccount && !loggedInAsInvited) {
    const invitePath = `/invite/${token}`;
    return (
      <div className="space-y-4 text-xs text-muted-foreground">
        <p className="leading-relaxed">
          El correo <code className="font-mono font-semibold text-foreground">{email}</code> ya tiene
          cuenta en Endtropia Hub. Inicia sesión con esa cuenta para aceptar el acceso a{" "}
          <strong className="text-foreground">{storeName}</strong>.
        </p>

        {currentSessionEmail ? (
          <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-800 dark:text-amber-200">
            <p className="leading-relaxed">
              Actualmente tienes sesión iniciada como{" "}
              <code className="font-mono font-semibold">{currentSessionEmail}</code>. Cierra esa
              sesión para entrar con <code className="font-mono font-semibold">{email}</code>.
            </p>
            <form action={signOutToLoginAction}>
              <input type="hidden" name="next" value={invitePath} />
              <Button type="submit" className="w-full gap-1.5">
                <LogOut className="h-3.5 w-3.5" />
                <span>Cerrar sesión e iniciar con {email}</span>
              </Button>
            </form>
          </div>
        ) : (
          <Button asChild className="w-full">
            <Link href={`/login?next=${encodeURIComponent(invitePath)}`}>
              Iniciar sesión y aceptar
            </Link>
          </Button>
        )}
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: existingAccount ? undefined : password,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "No se pudo activar la invitación.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Error de red al aceptar la invitación.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-border bg-muted/50 p-3.5 text-xs text-muted-foreground space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Store className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Tienda</span>
          </span>
          <strong className="text-foreground font-semibold">{storeName}</strong>
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-border/70">
          <span className="font-mono text-foreground">{email}</span>
          <Badge variant="outline" className="text-[10px] uppercase font-mono">
            {role}
          </Badge>
        </div>
      </div>

      {!existingAccount && currentSessionEmail ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
          Tienes sesión iniciada como <code className="font-mono">{currentSessionEmail}</code>. Al
          activar esta invitación entrarás automáticamente con{" "}
          <code className="font-mono">{email}</code>.
        </p>
      ) : null}

      {!existingAccount ? (
        <div>
          <label
            htmlFor="invite-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Elige tu contraseña (mínimo 8 caracteres)
          </label>
          <div className="relative">
            <Input
              id="invite-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              spellCheck={false}
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-9 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-300 font-medium">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={saving}
        className="w-full h-10 text-sm font-medium shadow-md shadow-indigo-600/25"
      >
        {saving
          ? "Activando acceso..."
          : existingAccount
          ? "Aceptar acceso a la tienda"
          : "Activar cuenta y entrar"}
      </Button>
    </form>
  );
}
