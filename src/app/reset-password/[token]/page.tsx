import Link from "next/link";
import { KeyRound } from "lucide-react";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";
import { Badge } from "@/components/ui/badge";
import { inspectPasswordResetToken } from "@/lib/auth/passwordReset";

export const dynamic = "force-dynamic";

interface ResetPasswordPageProps {
  params: Promise<{ token: string }>;
}

export default async function ResetPasswordPage({ params }: ResetPasswordPageProps) {
  const { token } = await params;
  const inspected = await inspectPasswordResetToken(token);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-12 overflow-hidden bg-background">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-gradient-to-b from-indigo-500/15 via-indigo-600/5 to-transparent blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-border/80 bg-muted/40 dark:bg-slate-900/40 p-2 shadow-2xl backdrop-blur-xl">
        <div className="rounded-2xl border border-border/60 bg-card p-7 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] space-y-5">
          <header>
            <div className="mb-3.5 inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                <KeyRound className="h-4 w-4" />
              </span>
              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                Seguridad Endtropia Hub
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Restablecer contraseña
            </h1>
          </header>

          {inspected.valid ? (
            <ResetPasswordForm token={token} email={inspected.email} />
          ) : (
            <div className="space-y-4 text-xs text-muted-foreground">
              <p>
                Este enlace de restablecimiento no es válido, ya fue utilizado o ha caducado.
                Solicita un nuevo enlace al Super Admin.
              </p>
              <Link
                href="/login"
                className="inline-block rounded-lg border border-border px-3 py-2 text-foreground hover:bg-muted"
              >
                Ir a iniciar sesión
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
