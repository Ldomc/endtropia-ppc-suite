import { redirect } from "next/navigation";

interface OperationsRedirectProps {
  searchParams: Promise<{ store?: string; period?: string; start?: string; end?: string }>;
}

export default async function OperationsPage({
  searchParams,
}: OperationsRedirectProps) {
  const params = await searchParams;
  const qs = new URLSearchParams();
  if (params.store) qs.set("store", params.store);
  if (params.period) qs.set("period", params.period);
  if (params.start) qs.set("start", params.start);
  if (params.end) qs.set("end", params.end);
  const query = qs.toString();
  redirect(query ? `/orders?${query}` : "/orders");
}
