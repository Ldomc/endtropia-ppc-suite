export function sanitizeNextPath(input: string | null | undefined): string {
  if (!input) return "/";
  const trimmed = input.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/";
  }
  return trimmed;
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
