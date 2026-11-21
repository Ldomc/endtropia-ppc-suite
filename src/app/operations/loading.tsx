export default function OperationsLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Fraud & Risk KPI Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl border border-border/60 bg-card p-4 space-y-2.5">
            <div className="h-3 w-28 bg-muted rounded" />
            <div className="h-7 w-20 bg-muted rounded" />
            <div className="h-3 w-32 bg-muted/70 rounded" />
          </div>
        ))}
      </div>

      {/* Incident bar skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-4 flex items-center justify-between">
        <div className="h-4 w-40 bg-muted rounded" />
        <div className="h-6 w-24 bg-muted/60 rounded" />
      </div>

      {/* Orders Table Skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-4 w-48 bg-muted rounded" />
          <div className="h-8 w-60 bg-muted/50 rounded-lg" />
        </div>
        <div className="space-y-2 pt-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-12 bg-muted/30 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
