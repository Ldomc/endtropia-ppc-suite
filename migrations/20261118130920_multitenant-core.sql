-- Endtropia Hub — Initial Multi-Tenant Schema & Strict RLS
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. STORES (Tenants)
CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  domain text,
  currency text NOT NULL DEFAULT 'EUR' CHECK (length(currency) = 3),
  platform text NOT NULL DEFAULT 'woocommerce',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. STORE MEMBERS (User <-> Store ACL)
CREATE TABLE public.store_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_members_unique UNIQUE (store_id, user_id)
);

CREATE INDEX idx_store_members_user_store ON public.store_members (user_id, store_id);
CREATE INDEX idx_store_members_store ON public.store_members (store_id);

-- 3. STORE INTEGRATIONS (Server-only secrets; zero anon/authenticated access)
CREATE TABLE public.store_integrations (
  store_id uuid PRIMARY KEY REFERENCES public.stores(id) ON DELETE CASCADE,
  woo_base_url text,
  woo_feed_secret text,
  webhook_secret text NOT NULL CHECK (length(webhook_secret) >= 16),
  telegram_chat_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. ORDERS (WooCommerce KPIs, Attribution, Gateways, Antifraud & Rescue CRM)
CREATE TABLE public.orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  woo_order_id integer NOT NULL,
  woo_customer_id integer,
  revenue numeric(12,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'EUR',
  status text NOT NULL,
  first_platform text NOT NULL DEFAULT 'Directo',
  first_detail text,
  last_platform text NOT NULL DEFAULT 'Directo',
  last_detail text,
  landing_page text,
  device_type text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  click_id text,
  click_id_type text,
  first_touch_at timestamptz,
  days_to_purchase numeric(6,1) NOT NULL DEFAULT 0,
  payment_method text,
  payment_method_title text,
  customer_name text,
  customer_email text,
  customer_phone text,
  customer_dni text,
  customer_address text,
  customer_city text,
  customer_postcode text,
  customer_ip text,
  lead_status text NOT NULL DEFAULT 'pending'
    CHECK (lead_status IN ('pending', 'contacted', 'recovered', 'discarded')),
  crm_notes text,
  ordered_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orders_store_woo_unique UNIQUE (store_id, woo_order_id)
);

CREATE INDEX idx_orders_store_ordered ON public.orders (store_id, ordered_at DESC);
CREATE INDEX idx_orders_store_status ON public.orders (store_id, status);
CREATE INDEX idx_orders_store_first_platform ON public.orders (store_id, first_platform);
CREATE INDEX idx_orders_store_payment_method ON public.orders (store_id, payment_method);
CREATE INDEX idx_orders_store_phone ON public.orders (store_id, customer_phone) WHERE customer_phone IS NOT NULL;
CREATE INDEX idx_orders_store_email ON public.orders (store_id, customer_email) WHERE customer_email IS NOT NULL;
CREATE INDEX idx_orders_store_dni ON public.orders (store_id, customer_dni) WHERE customer_dni IS NOT NULL;
CREATE INDEX idx_orders_store_ip ON public.orders (store_id, customer_ip) WHERE customer_ip IS NOT NULL;

-- 5. CHANNEL EXPENSES (Monthly Marketplace / Channel Spend for CPA & P&L)
CREATE TABLE public.channel_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  channel_slug text NOT NULL CHECK (channel_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  channel_name text NOT NULL CHECK (length(trim(channel_name)) > 0),
  period_year integer NOT NULL CHECK (period_year BETWEEN 2020 AND 2100),
  period_month integer NOT NULL CHECK (period_month BETWEEN 1 AND 12),
  cost_eur numeric(12,2) NOT NULL CHECK (cost_eur >= 0),
  invoice_number text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT channel_expenses_unique UNIQUE (store_id, channel_slug, period_year, period_month)
);

CREATE INDEX idx_channel_expenses_store_period
  ON public.channel_expenses (store_id, period_year DESC, period_month DESC);

-- 6. SECURITY DEFINER RLS HELPER (Recursion-safe, pinned search_path)
CREATE OR REPLACE FUNCTION public.has_store_role(p_store_id uuid, p_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.store_members sm
    WHERE sm.store_id = p_store_id
      AND sm.user_id = (SELECT auth.uid())
      AND sm.role = ANY (p_roles)
  );
$$;

REVOKE ALL ON FUNCTION public.has_store_role(uuid, text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_store_role(uuid, text[]) TO authenticated;

-- 7. IMMUTABLE TENANT GUARD TRIGGER
CREATE OR REPLACE FUNCTION public.prevent_store_id_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF NEW.store_id IS DISTINCT FROM OLD.store_id THEN
    RAISE EXCEPTION 'store_id is immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_store_members_immutable_store
  BEFORE UPDATE ON public.store_members
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_orders_immutable_store
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_channel_expenses_immutable_store
  BEFORE UPDATE ON public.channel_expenses
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

-- 8. UPDATED_AT TRIGGERS
CREATE TRIGGER trg_stores_updated_at
  BEFORE UPDATE ON public.stores
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

CREATE TRIGGER trg_store_members_updated_at
  BEFORE UPDATE ON public.store_members
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

CREATE TRIGGER trg_store_integrations_updated_at
  BEFORE UPDATE ON public.store_integrations
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

CREATE TRIGGER trg_channel_expenses_updated_at
  BEFORE UPDATE ON public.channel_expenses
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

-- 9. ENABLE RLS & REVOKE BROAD DEFAULTS
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_expenses ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.stores FROM anon, authenticated;
REVOKE ALL ON public.store_members FROM anon, authenticated;
REVOKE ALL ON public.store_integrations FROM anon, authenticated;
REVOKE ALL ON public.orders FROM anon, authenticated;
REVOKE ALL ON public.channel_expenses FROM anon, authenticated;

GRANT USAGE ON SCHEMA public TO authenticated;

-- 10. STORES GRANTS & POLICIES
GRANT SELECT ON public.stores TO authenticated;
GRANT UPDATE (name, domain, currency, active) ON public.stores TO authenticated;

CREATE POLICY "stores_select_member" ON public.stores
  FOR SELECT TO authenticated
  USING (public.has_store_role(id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY "stores_update_admin" ON public.stores
  FOR UPDATE TO authenticated
  USING (public.has_store_role(id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(id, ARRAY['owner', 'admin']));

-- 11. STORE_MEMBERS GRANTS & POLICIES
GRANT SELECT, INSERT, DELETE ON public.store_members TO authenticated;
GRANT UPDATE (role) ON public.store_members TO authenticated;

CREATE POLICY "store_members_select_self_or_admin" ON public.store_members
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR public.has_store_role(store_id, ARRAY['owner', 'admin'])
  );

CREATE POLICY "store_members_insert_owner" ON public.store_members
  FOR INSERT TO authenticated
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner']));

CREATE POLICY "store_members_update_owner" ON public.store_members
  FOR UPDATE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner']));

CREATE POLICY "store_members_delete_owner" ON public.store_members
  FOR DELETE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner']));

-- 12. STORE_INTEGRATIONS: ZERO POLICIES FOR anon/authenticated (server-only via project_admin)

-- 13. ORDERS GRANTS & POLICIES (Read for members; CRM fields editable by owner/admin only)
GRANT SELECT ON public.orders TO authenticated;
GRANT UPDATE (lead_status, crm_notes) ON public.orders TO authenticated;

CREATE POLICY "orders_select_member" ON public.orders
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY "orders_update_crm_admin" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

-- 14. CHANNEL_EXPENSES GRANTS & POLICIES
GRANT SELECT, INSERT, DELETE ON public.channel_expenses TO authenticated;
GRANT UPDATE (channel_name, cost_eur, invoice_number, notes) ON public.channel_expenses TO authenticated;

CREATE POLICY "channel_expenses_select_member" ON public.channel_expenses
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY "channel_expenses_insert_admin" ON public.channel_expenses
  FOR INSERT TO authenticated
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

CREATE POLICY "channel_expenses_update_admin" ON public.channel_expenses
  FOR UPDATE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

CREATE POLICY "channel_expenses_delete_admin" ON public.channel_expenses
  FOR DELETE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']));
