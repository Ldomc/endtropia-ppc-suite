import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { SecurityTotpSection } from "@/components/SecurityTotpSection";
import { getUserMfaStatus } from "@/lib/auth/mfaStore";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

export const dynamic = "force-dynamic";

interface SecurityPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function SecurityPage({ searchParams }: SecurityPageProps) {
  const [{ user, stores }, params] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/security");
  }

  const [mfaStatus, activeStore] = await Promise.all([
    getUserMfaStatus(user.id),
    Promise.resolve(resolveSelectedStore(stores, params.store)),
  ]);

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <div className="space-y-6">
        <header className="border-b border-border/80 pb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Seguridad de Cuenta
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
            Protección 2FA ({user.email})
          </h1>
        </header>

        <SecurityTotpSection
          initialEnabled={mfaStatus.enabled}
          initialEnabledAt={mfaStatus.enabledAt}
          initialRemainingCodes={mfaStatus.remainingRecoveryCodes}
        />
      </div>
    </AppShell>
  );
}
