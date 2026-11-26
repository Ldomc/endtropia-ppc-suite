export default function MarketplaceOrdersLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 animate-pulse">
      <div className="h-8 w-64 bg-muted rounded-lg" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 bg-card border border-border/70 rounded-2xl" />
        <div className="h-24 bg-card border border-border/70 rounded-2xl" />
        <div className="h-24 bg-card border border-border/70 rounded-2xl" />
        <div className="h-24 bg-card border border-border/70 rounded-2xl" />
      </div>
      <div className="h-80 bg-card border border-border/70 rounded-2xl" />
    </div>
  );
}
