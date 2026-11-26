// Endtropia Hub — Capability-URL KuantoKusta XML Feed (/api/feeds/kuantokusta/<storeSlug>_<hash32>.xml)
// Clean .xml path with mandatory 32-char cryptographic hash preventing multi-tenant enumeration

import { NextResponse, type NextRequest } from "next/server";
import { parseKuantoKustaFeedFilename } from "@/lib/marketplaces/kuantokusta/feedBuilder";
import { serveKuantoKustaXmlFeed } from "@/lib/marketplaces/kuantokusta/feedServer";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ feedFile: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { feedFile } = await context.params;
  const parsed = parseKuantoKustaFeedFilename(feedFile);
  if (!parsed) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  return serveKuantoKustaXmlFeed({
    storeSlug: parsed.storeSlug,
    providedToken: parsed.token,
  });
}
