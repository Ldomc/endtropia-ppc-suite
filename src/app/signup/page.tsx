import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PublicSignupForm } from "@/components/PublicSignupForm";
import { Badge } from "@/components/ui/badge";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  const allowed = isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-12 overflow-hidden bg-background">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-gradient-to-b from-indigo-500/15 via-indigo-600/5 to-transparent blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-border/80 bg-muted/40 dark:bg-slate-900/40 p-2 shadow-2xl backdrop-blur-xl">
        <div className="rounded-2xl border border-border/60 bg-card p-7 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] space-y-5">
          <header>
            <div className="mb-3.5 inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                Endtropia Hub
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {allowed ? "Crear tu tienda" : "Acceso solo por invitación"}
            </h1>
          </header>

          {allowed ? (
            <PublicSignupForm />
          ) : (
            <div className="rounded-xl border border-border bg-muted/50 p-4 text-xs text-muted-foreground space-y-2">
              <p>
                El auto-registro público está desactivado en esta instancia por motivos de seguridad.
              </p>
              <p className="text-foreground">
                Solicita un enlace de invitación seguro de 7 días al administrador del sistema.
              </p>
            </div>
          )}

          <p className="text-center text-xs text-muted-foreground border-t border-border pt-4">
            <Link href="/login" className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 hover:underline">
              Volver a iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
