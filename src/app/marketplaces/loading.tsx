// Endtropia Hub — Marketplaces Streaming Skeleton (Nivel 1 Hub Layout)

export default function MarketplacesLoading() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-44 bg-muted rounded-lg" />
        <div className="h-4 w-72 bg-muted/60 rounded" />
      </div>

      <div className="space-y-3">
        <div className="h-5 w-32 bg-muted rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="h-56 bg-card border border-border/70 rounded-2xl" />
          <div className="h-56 bg-card border border-border/70 rounded-2xl" />
        </div>
      </div>

      <div className="space-y-3">
        <div className="h-5 w-52 bg-muted rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-44 bg-card border border-border/70 rounded-2xl" />
          <div className="h-44 bg-card border border-border/70 rounded-2xl" />
          <div className="h-44 bg-card border border-border/70 rounded-2xl" />
          <div className="h-44 bg-card border border-border/70 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
