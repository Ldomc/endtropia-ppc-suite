"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";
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
}

export function AcceptInviteForm({
  token,
  email,
  storeName,
  role,
  existingAccount,
  loggedInAsInvited,
}: AcceptInviteFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (existingAccount && !loggedInAsInvited) {
    return (
      <div className="space-y-4 text-xs text-slate-300">
        <p className="leading-relaxed">
          El correo <code className="text-white font-mono">{email}</code> ya tiene cuenta en Endtropia
          Hub. Inicia sesión con esa cuenta para aceptar el acceso a{" "}
          <strong className="text-white">{storeName}</strong>.
        </p>
        <Button asChild className="w-full">
          <Link href={`/login?next=${encodeURIComponent(`/invite/${token}`)}`}>
            Iniciar sesión y aceptar
          </Link>
        </Button>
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
      router.push(existingAccount ? "/" : "/login");
      router.refresh();
    } catch {
      setError("Error de red al aceptar la invitación.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300 space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slate-400">
            <Store className="h-3.5 w-3.5 text-indigo-400" />
            <span>Tienda</span>
          </span>
          <strong className="text-white font-semibold">{storeName}</strong>
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-slate-850">
          <span className="font-mono text-slate-400">{email}</span>
          <Badge variant="outline" className="text-[10px] uppercase font-mono">
            {role}
          </Badge>
        </div>
      </div>

      {!existingAccount ? (
        <div>
          <label htmlFor="invite-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Elige tu contraseña (mínimo 8 caracteres)
          </label>
          <Input
            id="invite-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="text-sm font-mono"
          />
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-rose-300 font-medium">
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
