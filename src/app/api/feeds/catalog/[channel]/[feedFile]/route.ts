// Endtropia Hub — Capability-URL Catalog & AI Commerce Feed Endpoint
// Serves /api/feeds/catalog/<channel>/<storeSlug>_<hash32>.<xml|jsonl> with anti-enumeration 401

import { NextResponse, type NextRequest } from "next/server";
import { getCatalogFeedChannel } from "@/lib/marketplaces/catalogFeeds/types";
import { serveCatalogFeed } from "@/lib/marketplaces/catalogFeeds/feedServer";
import { parseCapabilityFeedFilename } from "@/lib/marketplaces/shared/feedLoader";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ channel: string; feedFile: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { channel, feedFile } = await context.params;
  const def = getCatalogFeedChannel(channel);
  if (!def) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  const parsed = parseCapabilityFeedFilename(feedFile, def.ext);
  if (!parsed) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  return serveCatalogFeed({
    channelKey: def.key,
    storeSlug: parsed.storeSlug,
    providedToken: parsed.token,
  });
}
