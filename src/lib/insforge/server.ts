import { cookies } from "next/headers";
import { createAdminClient } from "@insforge/sdk";
import { createServerClient } from "@insforge/sdk/ssr";

export async function createInsForgeServerClient() {
  return createServerClient({
    cookies: await cookies(),
  });
}

export function createInsForgeAdminClient() {
  const baseUrl = process.env.NEXT_PUBLIC_INSFORGE_URL;
  const apiKey = process.env.INSFORGE_API_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_INSFORGE_URL or INSFORGE_API_KEY for server admin client."
    );
  }

  return createAdminClient({ baseUrl, apiKey });
}
