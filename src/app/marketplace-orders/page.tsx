import { redirect } from "next/navigation";

interface MarketplaceOrdersRedirectProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function MarketplaceOrdersPage({
  searchParams,
}: MarketplaceOrdersRedirectProps) {
  const params = await searchParams;
  const qs = new URLSearchParams();
  qs.set("tab", "marketplaces");
  if (params.store) qs.set("store", params.store);
  redirect(`/orders?${qs.toString()}`);
}
