export type StoreRole = "owner" | "admin" | "viewer";

export interface Store {
  id: string;
  slug: string;
  name: string;
  domain: string | null;
  currency: string;
  platform: string;
  active: boolean;
  created_at: string;
}

export interface StoreAccess extends Store {
  role: StoreRole;
}

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string | null;
}
