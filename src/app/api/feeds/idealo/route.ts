// Endtropia Hub — Legacy Query-Param Idealo XML Feed (/api/feeds/idealo?store=...&token=...)
// Requires mandatory token (zero unauthenticated slug enumeration); prefer /api/feeds/idealo/<slug>_<hash32>.xml

import { type NextRequest } from "next/server";
import { serveIdealoXmlFeed } from "@/lib/marketplaces/idealo/feedServer";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const storeSlug = request.nextUrl.searchParams.get("store")?.trim().toLowerCase() || "";
  const token =
    request.nextUrl.searchParams.get("token")?.trim() ||
    request.headers.get("x-feed-token")?.trim() ||
    "";

  return serveIdealoXmlFeed({
    storeSlug,
    providedToken: token,
    requestOrigin: request.nextUrl.origin,
  });
}
