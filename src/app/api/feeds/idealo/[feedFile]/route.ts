// Endtropia Hub — Capability-URL Idealo XML Feed (/api/feeds/idealo/<storeSlug>_<hash32>.xml)
// Clean .xml path with mandatory 32-char cryptographic hash preventing multi-tenant enumeration

import { NextResponse, type NextRequest } from "next/server";
import { parseIdealoFeedFilename } from "@/lib/marketplaces/idealo/clickTracker";
import { serveIdealoXmlFeed } from "@/lib/marketplaces/idealo/feedServer";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ feedFile: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { feedFile } = await context.params;
  const parsed = parseIdealoFeedFilename(feedFile);
  if (!parsed) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  return serveIdealoXmlFeed({
    storeSlug: parsed.storeSlug,
    providedToken: parsed.token,
    requestOrigin: request.nextUrl.origin,
  });
}
