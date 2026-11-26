// Endtropia Hub — Server & Admin Database Client Factory (PostgreSQL 16 + Native Auth)
// Preserves createInsForgeServerClient / createInsForgeAdminClient exports for zero-churn island compatibility

import { createDatabaseClient, type DatabaseClient } from "@/lib/db/queryBuilder";
import { getCurrentSessionUser, type SessionUser } from "@/lib/auth/session";

export interface ServerClient {
  auth: {
    getCurrentUser: () => Promise<{ data: { user: SessionUser | null }; error: null }>;
  };
  database: DatabaseClient;
}

export async function createInsForgeServerClient(): Promise<ServerClient> {
  const user = await getCurrentSessionUser();
  return {
    auth: {
      getCurrentUser: async () => ({ data: { user }, error: null }),
    },
    database: createDatabaseClient({ role: "authenticated", userId: user?.id ?? null }),
  };
}

export function createInsForgeAdminClient(): { database: DatabaseClient } {
  return {
    database: createDatabaseClient({ role: "admin" }),
  };
}
