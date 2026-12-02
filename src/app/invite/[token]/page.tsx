import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AcceptInviteForm } from "@/components/AcceptInviteForm";
import { Badge } from "@/components/ui/badge";
import { hashInvitationToken } from "@/lib/auth/invitations";
import {
  createInsForgeAdminClient,
  createInsForgeServerClient,
} from "@/lib/insforge/server";

export const dynamic = "force-dynamic";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const admin = createInsForgeAdminClient();
  const tokenHash = hashInvitationToken(token);

  const { data: invite } = await admin.database
    .from("store_invitations")
    .select("email, role, expires_at, accepted_at, store_id")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  const isValid =
    Boolean(invite) &&
    !invite?.accepted_at &&
    new Date(invite?.expires_at ?? 0).getTime() > Date.now();

  let storeName = "tu tienda";
  let existingAccount = false;
  let loggedInAsInvited = false;
  let currentSessionEmail: string | null = null;

  if (isValid && invite) {
    const [storeRes, existingRes, serverClient] = await Promise.all([
      admin.database.from("stores").select("name").eq("id", invite.store_id).maybeSingle(),
      admin.database.rpc("resolve_user_id_by_email", { p_email: invite.email }),
      createInsForgeServerClient(),
    ]);
    if (storeRes.data?.name) storeName = storeRes.data.name;
    existingAccount = Boolean(existingRes.data);
    const { data: sessionData } = await serverClient.auth.getCurrentUser();
    currentSessionEmail = sessionData?.user?.email ?? null;
    if (existingAccount && currentSessionEmail) {
      loggedInAsInvited =
        currentSessionEmail.trim().toLowerCase() === invite.email.trim().toLowerCase();
    }
  }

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
                Invitación Endtropia Hub
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Activar tu acceso
            </h1>
          </header>

          {isValid && invite ? (
            <AcceptInviteForm
              token={token}
              email={invite.email}
              storeName={storeName}
              role={invite.role}
              existingAccount={existingAccount}
              loggedInAsInvited={loggedInAsInvited}
              currentSessionEmail={currentSessionEmail}
            />
          ) : (
            <div className="space-y-4 text-xs text-muted-foreground">
              <p>
                Esta invitación no es válida, ya fue aceptada o ha caducado. Pide un nuevo
                enlace al administrador de la tienda.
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
