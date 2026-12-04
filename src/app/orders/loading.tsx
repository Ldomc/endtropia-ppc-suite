export default function OrdersLoading() {
  return (
    <div className="min-h-screen bg-background md:pl-64">
      <div className="max-w-[1360px] mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6 animate-pulse">
        <div className="flex items-center justify-between border-b border-border/70 pb-4">
          <div className="space-y-2">
            <div className="h-7 w-32 rounded-lg bg-muted" />
            <div className="h-3.5 w-72 rounded bg-muted/70" />
          </div>
          <div className="h-9 w-64 rounded-xl bg-muted" />
        </div>
        <div className="h-10 w-80 rounded-lg bg-muted/70" />
        <div className="h-96 rounded-xl border border-border/80 bg-card" />
      </div>
    </div>
  );
}
