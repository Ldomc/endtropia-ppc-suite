// Endtropia Hub — Pure Capability-URL Filename Parsing & Constant-Time Token Verification
// Zero Next.js/DB dependencies so both Route Handlers and native node --test suites can import safely

import { timingSafeEqual } from "node:crypto";

export type CapabilityFeedExtension = "xml" | "jsonl";

export function safeTokenEqual(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function parseCapabilityFeedFilename(
  feedFile: string,
  ext: CapabilityFeedExtension
): { storeSlug: string; token: string } | null {
  const escapedExt = ext === "jsonl" ? "jsonl" : "xml";
  const match = feedFile.trim().match(new RegExp(`^([a-z0-9-]+)_([a-f0-9]{32})\\.${escapedExt}$`));
  if (!match || !match[1] || !match[2]) return null;
  return { storeSlug: match[1], token: match[2] };
}
