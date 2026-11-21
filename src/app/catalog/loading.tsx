export default function CatalogLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Catalog Header Skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="h-6 w-48 bg-muted rounded" />
            <div className="h-5 w-16 bg-muted/60 rounded-full" />
          </div>
          <div className="h-3.5 w-72 bg-muted/70 rounded" />
        </div>
        <div className="h-8 w-36 bg-muted/80 rounded-lg" />
      </div>

      {/* Filter Bar Skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-3 flex flex-col sm:flex-row gap-2.5">
        <div className="h-9 flex-1 bg-muted/40 rounded-lg" />
        <div className="h-9 w-32 bg-muted/40 rounded-lg" />
        <div className="h-9 w-32 bg-muted/40 rounded-lg" />
      </div>

      {/* Table/Cards Skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-4 space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 bg-muted/30 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
