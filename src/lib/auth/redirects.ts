const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const INTERNAL_ORIGIN = "https://internal.invalid";

export function sanitizeNextPath(input: string | null | undefined): string {
  if (!input) return "/";
  const trimmed = input.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    CONTROL_CHARS.test(trimmed)
  ) {
    return "/";
  }

  try {
    const parsed = new URL(trimmed, INTERNAL_ORIGIN);
    if (parsed.origin !== INTERNAL_ORIGIN) return "/";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

export function resolveSelectedStore<T extends { slug: string }>(
  stores: readonly T[],
  requestedSlug?: string | null
): T | null {
  if (stores.length === 0) return null;
  if (requestedSlug) {
    const match = stores.find((store) => store.slug === requestedSlug);
    if (match) return match;
  }
  return stores[0] ?? null;
}
