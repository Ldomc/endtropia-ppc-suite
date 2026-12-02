"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ResetPasswordFormProps {
  token: string;
  email: string;
}

export function ResetPasswordForm({ token, email }: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "No se pudo restablecer la contraseña.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Error de red al restablecer la contraseña.");
    } finally {
      setSaving(false);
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
          htmlFor="reset-password"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Nueva contraseña (mínimo 8 caracteres)
        </label>
        <div className="relative">
          <Input
            id="reset-password"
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
        {saving ? "Guardando contraseña..." : "Guardar contraseña y entrar"}
      </Button>
    </form>
  );
}
