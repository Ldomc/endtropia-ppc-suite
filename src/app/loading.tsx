export default function DashboardLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl border border-border/60 bg-card p-4 space-y-2.5">
            <div className="h-3 w-24 bg-muted rounded" />
            <div className="h-7 w-32 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted/70 rounded" />
          </div>
        ))}
      </div>

      {/* Gateways Skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-4 w-40 bg-muted rounded" />
          <div className="h-4 w-20 bg-muted rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted/40 rounded-lg p-3 space-y-2">
              <div className="h-3 w-20 bg-muted rounded" />
              <div className="h-5 w-24 bg-muted rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Advanced Insights Skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
        <div className="h-4 w-48 bg-muted rounded" />
        <div className="h-40 bg-muted/30 rounded-lg" />
      </div>

      {/* Platforms Table Skeleton */}
      <div className="rounded-xl border border-border/60 bg-card p-5 space-y-3">
        <div className="h-4 w-36 bg-muted rounded" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-muted/30 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
