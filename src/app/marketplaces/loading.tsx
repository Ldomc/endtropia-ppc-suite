// Endtropia Hub — Marketplaces Streaming Skeleton

export default function MarketplacesLoading() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-pulse">
      <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-border/70 pb-4">
        <div className="space-y-2">
          <div className="h-6 w-48 bg-muted rounded" />
          <div className="h-4 w-72 bg-muted/60 rounded" />
        </div>
        <div className="h-9 w-28 bg-muted rounded" />
      </div>

      <div className="flex gap-2 border-b border-border/60 pb-2">
        <div className="h-8 w-32 bg-muted rounded-lg" />
        <div className="h-8 w-28 bg-muted/40 rounded-lg" />
      </div>

      <div className="h-64 bg-card border border-border/70 rounded-xl" />
      <div className="h-72 bg-card border border-border/70 rounded-xl" />
    </div>
  );
}
