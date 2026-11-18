"use client";

import { useActionState } from "react";
import { Lock, Mail, ShieldAlert } from "lucide-react";
import { signInAction, type AuthFormState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface LoginFormProps {
  nextPath: string;
}

const initialState: AuthFormState = { error: null };

export function LoginForm({ nextPath }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Correo electrónico
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="usuario@tienda.com"
            className="pl-9 text-sm"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Contraseña
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            placeholder="••••••••"
            className="pl-9 text-sm font-mono"
          />
        </div>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full h-10 text-sm font-medium shadow-md shadow-indigo-600/25"
      >
        {isPending ? "Verificando credenciales..." : "Entrar al panel"}
      </Button>
    </form>
  );
}
