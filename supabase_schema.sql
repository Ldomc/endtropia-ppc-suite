-- ============================================================
-- AGENTE GOOGLE ADS + WOOCOMMERCE: ESQUEMA MULTI-TIENDA SUPABASE
-- Endtropia PPC Suite — Full-Spectrum Architecture (v4.14.1)
-- Compatible al 100% con Snippets v2.7, Google Ads API v26, Next.js 14 y n8n
-- ============================================================

-- Habilitar extensión para UUIDs
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- 1. TABLA: CLIENTES / TIENDAS (Multi-inquilino)
-- ------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                      -- Identificador corto: 'movilines', 'tienda2'
  name text not null,                             -- 'Movilines'
  google_customer_id text not null,               -- '4884058808'
  login_customer_id text not null,                -- '1460335029' (tu MCC de agencia)
  ads_conversion_id text,                         -- 'AW-943886199'
  currency text not null default 'EUR',
  cpa_target numeric(10,2) not null default 10.00,  -- 10.00 €
  roas_target numeric(5,2) not null default 4.00,   -- 4.00x (400%)
  daily_budget_limit numeric(10,2) default 50.00,
  platform text not null default 'woocommerce',
  active boolean not null default true,
  telegram_chat_id text,                          -- ID del chat/grupo de Telegram
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Insertar cliente inicial Movilines
insert into public.clients (
  slug, name, google_customer_id, login_customer_id, ads_conversion_id, cpa_target, roas_target
) values (
  'movilines', 'Movilines', '4884058808', '1460335029', 'AW-943886199', 10.00, 4.00
) on conflict (slug) do update set
  google_customer_id = excluded.google_customer_id,
  login_customer_id = excluded.login_customer_id;

-- ------------------------------------------------------------
-- 2. TABLA: PEDIDOS Y ATRIBUCIÓN (WooCommerce First-Party + Pasarelas)
-- ------------------------------------------------------------
create table if not exists public.orders_attribution (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  order_id integer not null,                      -- ID del pedido en WooCommerce
  user_id integer,                                -- ID de usuario en WordPress (o null si invitado)
  revenue numeric(10,2) not null,                 -- Importe total del pedido
  moneda text not null default 'EUR',
  estado text not null,                           -- 'processing', 'completed', 'cancelled', 'refunded', 'failed'
  
  -- Campos de atribución multitáctil
  first_platform text,                            -- 'Google Ads', 'Meta Ads', 'Directo', 'Google Orgánico', 'Idealo', 'ChatGPT'
  first_detail text,                              -- 'gclid: CjwKCAi...', 'Campaña: Black_Friday'
  last_platform text,
  last_detail text,
  landing_page text,                              -- URL donde aterrizó
  device_type text,                               -- 'mobile', 'desktop', 'tablet'
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  click_id text,                                  -- El valor del gclid, fbclid, msclkid...
  click_id_type text,                             -- 'gclid', 'gbraid', 'wbraid', 'fbclid'
  first_touch_at timestamptz,
  days_to_purchase numeric(6,1) default 0,
  
  -- Campos de Identidad Real & Prevención Antifraude (Sin anonimizar)
  customer_name text,                             -- Nombre y apellidos completos
  customer_email text,                            -- Email de facturación
  customer_phone text,                            -- Teléfono de contacto / WhatsApp agencia
  customer_dni text,                              -- DNI / NIF / CIF de facturación
  customer_address text,                          -- Dirección completa de entrega
  customer_postcode text,                         -- Código Postal
  customer_ip text,                               -- IP pública del cliente
  
  -- Campos de Pasarela y Método de Pago (Detección de Fricción & Comisiones)
  payment_method text,                            -- Slug técnico: 'redsys', 'bizum_redsys', 'sequra', 'cetelem'
  payment_method_title text,                      -- Título legible: 'Pago Seguro Tarjeta Redsys', 'Bizum', 'SeQura'
  
  -- CRM y Rescate Comercial
  lead_status text default 'pending',             -- 'pending', 'contacted', 'recovered', 'discarded'
  crm_notes text,                                 -- Bitácora de seguimiento comercial
  
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  constraint unique_client_order unique (client_id, order_id)
);

-- Índices de alto rendimiento para consultas forenses y analíticas
create index if not exists idx_orders_client_created on public.orders_attribution (client_id, created_at desc);
create index if not exists idx_orders_click_id on public.orders_attribution (click_id_type, click_id);
create index if not exists idx_orders_first_platform on public.orders_attribution (first_platform);
create index if not exists idx_orders_phone on public.orders_attribution(customer_phone);
create index if not exists idx_orders_email on public.orders_attribution(customer_email);
create index if not exists idx_orders_dni on public.orders_attribution(customer_dni);
create index if not exists idx_orders_ip on public.orders_attribution(customer_ip);
create index if not exists idx_orders_payment_method on public.orders_attribution(payment_method);

-- ------------------------------------------------------------
-- 3. TABLA: FACTURAS & GASTOS DE MARKETPLACES (P&L Multicanal)
-- ------------------------------------------------------------
create table if not exists public.client_channel_expenses (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  channel_slug text not null,         -- 'idealo', 'miravia', 'amazon', 'tiktok', 'criteo'
  channel_name text not null,         -- 'Idealo Marketplace', 'Miravia', 'Amazon Ads'
  period_month integer not null,      -- 1 a 12
  period_year integer not null,       -- 2026, 2025
  cost_eur numeric(10,2) not null,    -- Importe neto de la factura (€)
  invoice_number text,                -- 'INV-2026-IDEALO-10'
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint unique_client_channel_period unique (client_id, channel_slug, period_year, period_month)
);

create index if not exists idx_channel_expenses_client on public.client_channel_expenses (client_id, period_year, period_month);

-- ------------------------------------------------------------
-- 4. TABLA: MÉTRICAS DIARIAS DE GOOGLE ADS (Alimentada por n8n Cron)
-- ------------------------------------------------------------
create table if not exists public.campaign_daily_metrics (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  campaign_id text not null,
  campaign_name text not null,
  metrics_date date not null,
  cost numeric(10,2) not null,                    -- Gasto en €
  clicks integer not null default 0,
  impressions integer not null default 0,
  conversions_reported numeric(10,2) not null default 0,      -- Conversiones que reporta Google
  conversions_value_reported numeric(10,2) not null default 0,-- Ingresos que reporta Google
  ctr numeric(6,4),                               -- Click-through-rate
  avg_cpc numeric(10,2),                          -- Coste por clic medio
  created_at timestamptz not null default now(),
  
  constraint unique_client_campaign_date unique (client_id, campaign_id, metrics_date)
);

create index if not exists idx_metrics_client_date on public.campaign_daily_metrics (client_id, metrics_date desc);

-- ------------------------------------------------------------
-- 5. TABLA: AUDITORÍA DE TÉRMINOS DE BÚSQUEDA (Negative & Gold Miner)
-- ------------------------------------------------------------
create table if not exists public.search_terms_audit (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  search_term text not null,
  campaign_name text not null,
  ad_group_name text,
  cost numeric(10,2) not null,
  clicks integer not null default 0,
  conversions numeric(10,2) not null default 0,
  is_flagged_negative boolean not null default false,
  ai_reason text,                                 -- Clasificación semántica de la IA
  status text not null default 'PENDING',         -- 'PENDING', 'OPPORTUNITY', 'PROTECTED', 'APPLIED'
  analyzed_at timestamptz not null default now(),
  
  constraint unique_client_search_term unique (client_id, search_term)
);

create index if not exists idx_search_terms_status on public.search_terms_audit (client_id, status);

-- ------------------------------------------------------------
-- 6. TABLA: BUZÓN DE RECOMENDACIONES DEL AGENTE (Human-in-the-Loop)
-- ------------------------------------------------------------
create table if not exists public.agent_recommendations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  type text not null,                             -- 'ADD_NEGATIVE_KEYWORD', 'SCALE_WINNER_EXACT', 'UPDATE_CAMPAIGN_BUDGET'
  title text not null,
  description text not null,
  action_payload jsonb not null default '{}'::jsonb, -- Payload canónico para mutar vía n8n
  status text not null default 'PENDING',         -- 'PENDING', 'APPROVED', 'REJECTED', 'APPLIED'
  telegram_message_id text,
  created_at timestamptz not null default now(),
  executed_at timestamptz
);

create index if not exists idx_recommendations_status on public.agent_recommendations (client_id, status);

-- ------------------------------------------------------------
-- 7. TABLA: PISTA INMUTABLE DE AUDITORÍA & ROLLBACK (Mutations Audit Log)
-- ------------------------------------------------------------
create table if not exists public.mutations_audit_log (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  user_id uuid,
  action_type text not null,                      -- 'UPDATE_BUDGET', 'PAUSE_KEYWORD', 'ADD_NEGATIVE', 'SCALE_WINNER', 'PAUSE_CAMPAIGN'
  target_id text not null,                        -- Campaign ID, Criterion ID o Keyword
  target_name text,                               -- Nombre descriptivo de la campaña o término
  old_value jsonb,                                -- Valor previo ({ amount: 10.00, status: "ENABLED" })
  new_value jsonb,                                -- Valor aplicado ({ amount: 25.00, status: "PAUSED" })
  applied_by text not null default 'USER',        -- 'USER', 'AGENT_AI_AUTO', 'NIGHT_SHIELD'
  status text not null default 'APPLIED',         -- 'PENDING', 'APPLIED', 'FAILED', 'REVERTED'
  google_ads_response jsonb,                      -- Respuesta devuelta por Google Ads API v26
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_log_client on public.mutations_audit_log (client_id, created_at desc);

-- ------------------------------------------------------------
-- 8. VISTA INTELIGENTE: RECONCILIACIÓN REAL DE RENTABILIDAD (ROAS Real)
-- Cruza el gasto de Google Ads con los pedidos reales verificados en WooCommerce
-- ------------------------------------------------------------
create or replace view public.vw_daily_client_reconciliation as
with ads_spend as (
  select
    client_id,
    metrics_date as date,
    sum(cost) as total_ads_spend,
    sum(clicks) as total_clicks,
    sum(conversions_reported) as google_reported_conversions,
    sum(conversions_value_reported) as google_reported_revenue
  from public.campaign_daily_metrics
  group by client_id, metrics_date
),
real_orders as (
  select
    client_id,
    date(created_at) as date,
    count(*) filter (where estado not in ('cancelled', 'refunded', 'failed')) as total_real_orders,
    count(*) filter (where click_id_type in ('gclid', 'gbraid', 'wbraid') and estado not in ('cancelled', 'refunded', 'failed')) as real_google_orders,
    coalesce(sum(revenue) filter (where estado not in ('cancelled', 'refunded', 'failed')), 0) as total_real_revenue,
    coalesce(sum(revenue) filter (where click_id_type in ('gclid', 'gbraid', 'wbraid') and estado not in ('cancelled', 'refunded', 'failed')), 0) as real_google_revenue
  from public.orders_attribution
  group by client_id, date(created_at)
)
select
  c.id as client_id,
  c.name as client_name,
  coalesce(s.date, r.date) as date,
  coalesce(s.total_ads_spend, 0) as ads_spend,
  coalesce(r.real_google_orders, 0) as real_google_orders,
  coalesce(r.real_google_revenue, 0) as real_google_revenue,
  coalesce(s.google_reported_revenue, 0) as google_reported_revenue,
  -- ROAS REAL (Ventas reales en WC con gclid / Gasto en Ads)
  case 
    when coalesce(s.total_ads_spend, 0) > 0 then round((coalesce(r.real_google_revenue, 0) / s.total_ads_spend), 2)
    else 0 
  end as real_google_roas,
  -- CPA REAL (€ / pedido real de Google)
  case 
    when coalesce(r.real_google_orders, 0) > 0 then round((s.total_ads_spend / r.real_google_orders), 2)
    else null 
  end as real_google_cpa,
  c.cpa_target,
  c.roas_target
from public.clients c
left join ads_spend s on s.client_id = c.id
left join real_orders r on r.client_id = c.id and r.date = s.date
order by date desc;

-- ------------------------------------------------------------
-- 9. TABLA: PALABRAS CLAVE ACTIVAS EN PUJAS (Bidding Keywords)
-- ------------------------------------------------------------
create table if not exists public.google_ads_bidding_keywords (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  criterion_id text not null,
  campaign_id text not null,
  campaign_name text not null,
  ad_group_id text,
  ad_group_name text,
  keyword text not null,
  match_type text not null default 'Amplia',
  status text not null default 'Apto',
  quality_score integer,
  creative_qs text default 'PROMEDIO',          -- 'POR_DEBAJO_DEL_PROMEDIO', 'PROMEDIO', 'POR_ENCIMA_DEL_PROMEDIO'
  post_click_qs text default 'PROMEDIO',        -- 'POR_DEBAJO_DEL_PROMEDIO', 'PROMEDIO', 'POR_ENCIMA_DEL_PROMEDIO'
  search_predicted_ctr text default 'PROMEDIO', -- 'POR_DEBAJO_DEL_PROMEDIO', 'PROMEDIO', 'POR_ENCIMA_DEL_PROMEDIO'
  clicks integer not null default 0,
  impressions integer not null default 0,
  ctr numeric(6,4) not null default 0,
  avg_cpc numeric(10,2) not null default 0,
  cost numeric(10,2) not null default 0,
  conversions numeric(10,2) not null default 0,
  cpa numeric(10,2),
  warning text,
  updated_at timestamptz not null default now(),

  constraint unique_client_criterion unique (client_id, criterion_id)
);

create index if not exists idx_bidding_keywords_client on public.google_ads_bidding_keywords (client_id, cost desc);

-- ------------------------------------------------------------
-- 10. TABLA: BIBLIOTECA DE PALABRAS NEGATIVAS APLICADAS
-- ------------------------------------------------------------
create table if not exists public.google_ads_negative_keywords (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  criterion_id text not null,
  level text not null default 'Campaña',
  campaign_id text,
  campaign_name text not null,
  ad_group_id text,
  ad_group_name text,
  keyword text not null,
  match_type text not null default 'Frase',
  updated_at timestamptz not null default now(),

  constraint unique_client_negative unique (client_id, criterion_id)
);

create index if not exists idx_negative_keywords_client on public.google_ads_negative_keywords (client_id);

-- ------------------------------------------------------------
-- 11. TABLA: RECURSOS CREATIVOS & COPYS (Assets RSA)
-- ------------------------------------------------------------
create table if not exists public.google_ads_assets (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  asset_id text not null,
  campaign_name text not null,
  type text not null default 'HEADLINE',        -- 'HEADLINE', 'DESCRIPTION', 'SITELINK', 'CALLOUT', 'IMAGE'
  text text not null,
  performance_label text not null default 'GOOD',-- 'LOW', 'GOOD', 'BEST', 'LEARNING'
  suggested_replacement text,
  replacement_reason text,
  status text not null default 'ACTIVE',
  updated_at timestamptz not null default now(),

  constraint unique_client_asset unique (client_id, asset_id)
);

create index if not exists idx_assets_client on public.google_ads_assets (client_id, performance_label);

-- ------------------------------------------------------------
-- 12. TABLA: OBJETIVOS Y ACCIONES DE CONVERSIÓN (Conversion Goals)
-- ------------------------------------------------------------
create table if not exists public.google_ads_conversion_goals (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  conversion_action_id text not null,
  name text not null,
  category text not null default 'Purchase',
  is_primary boolean not null default true,
  status text not null default 'ENABLED',
  health text not null default 'OPTIMAL',        -- 'OPTIMAL', 'WARNING'
  observation text,
  updated_at timestamptz not null default now(),

  constraint unique_client_conversion unique (client_id, conversion_action_id)
);

create index if not exists idx_conversion_goals_client on public.google_ads_conversion_goals (client_id);

-- ------------------------------------------------------------
-- 13. TABLA: RENDIMIENTO POR DISPOSITIVO Y HORARIOS (Dayparting & Escudo Nocturno)
-- ------------------------------------------------------------
create table if not exists public.google_ads_device_dayparting (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  campaign_id text not null,
  campaign_name text not null,
  device_type text not null,                    -- 'MOBILE', 'DESKTOP', 'TABLET'
  hour_of_day integer,                          -- 0..23
  day_of_week text,                             -- 'MONDAY'..'SUNDAY'
  cost numeric(10,2) not null default 0,
  clicks integer not null default 0,
  conversions numeric(10,2) not null default 0,
  bid_modifier numeric(5,2) not null default 0.00, -- -0.50 (-50%), +0.20 (+20%)
  updated_at timestamptz not null default now(),

  constraint unique_client_campaign_device_schedule unique (client_id, campaign_id, device_type, hour_of_day, day_of_week)
);

create index if not exists idx_device_dayparting_client on public.google_ads_device_dayparting (client_id, cost desc);

-- ------------------------------------------------------------
-- 14. TABLA: INTELIGENCIA COMPETITIVA (Auction Insights)
-- ------------------------------------------------------------
create table if not exists public.google_ads_auction_insights (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  campaign_id text not null,
  campaign_name text not null,
  competitor_domain text not null,              -- 'amazon.es', 'pccomponentes.com', 'mediamarkt.es'
  impression_share numeric(5,2) not null default 0,  -- Cuota de impresiones (%)
  overlap_rate numeric(5,2) not null default 0,      -- Tasa de solapamiento (%)
  outranking_share numeric(5,2) not null default 0,  -- Cuota de superación (%)
  top_of_page_rate numeric(5,2) not null default 0,  -- Tasa parte superior (%)
  updated_at timestamptz not null default now(),

  constraint unique_client_campaign_competitor unique (client_id, campaign_id, competitor_domain)
);

create index if not exists idx_auction_insights_client on public.google_ads_auction_insights (client_id, impression_share desc);

-- ============================================================
-- 15. SEGURIDAD: ROW LEVEL SECURITY (RLS) EN EL 100% DE LAS TABLAS
-- ============================================================
alter table public.clients enable row level security;
alter table public.orders_attribution enable row level security;
alter table public.client_channel_expenses enable row level security;
alter table public.campaign_daily_metrics enable row level security;
alter table public.search_terms_audit enable row level security;
alter table public.agent_recommendations enable row level security;
alter table public.mutations_audit_log enable row level security;
alter table public.google_ads_bidding_keywords enable row level security;
alter table public.google_ads_negative_keywords enable row level security;
alter table public.google_ads_assets enable row level security;
alter table public.google_ads_conversion_goals enable row level security;
alter table public.google_ads_device_dayparting enable row level security;
alter table public.google_ads_auction_insights enable row level security;

-- Políticas universales permisivas para backend / service-role y app
create policy "Allow all read on clients" on public.clients for select using (true);
create policy "Allow all write on clients" on public.clients for all using (true);

create policy "Allow all read on orders attribution" on public.orders_attribution for select using (true);
create policy "Allow all write on orders attribution" on public.orders_attribution for all using (true);

create policy "Allow all read on client channel expenses" on public.client_channel_expenses for select using (true);
create policy "Allow all write on client channel expenses" on public.client_channel_expenses for all using (true);

create policy "Allow all read on campaign daily metrics" on public.campaign_daily_metrics for select using (true);
create policy "Allow all write on campaign daily metrics" on public.campaign_daily_metrics for all using (true);

create policy "Allow all read on search terms audit" on public.search_terms_audit for select using (true);
create policy "Allow all write on search terms audit" on public.search_terms_audit for all using (true);

create policy "Allow all read on agent recommendations" on public.agent_recommendations for select using (true);
create policy "Allow all write on agent recommendations" on public.agent_recommendations for all using (true);

create policy "Allow all read on mutations audit log" on public.mutations_audit_log for select using (true);
create policy "Allow all write on mutations audit log" on public.mutations_audit_log for all using (true);

create policy "Allow all read on bidding keywords" on public.google_ads_bidding_keywords for select using (true);
create policy "Allow all write on bidding keywords" on public.google_ads_bidding_keywords for all using (true);

create policy "Allow all read on negative keywords" on public.google_ads_negative_keywords for select using (true);
create policy "Allow all write on negative keywords" on public.google_ads_negative_keywords for all using (true);

create policy "Allow all read on assets" on public.google_ads_assets for select using (true);
create policy "Allow all write on assets" on public.google_ads_assets for all using (true);

create policy "Allow all read on conversion goals" on public.google_ads_conversion_goals for select using (true);
create policy "Allow all write on conversion goals" on public.google_ads_conversion_goals for all using (true);

create policy "Allow all read on device dayparting" on public.google_ads_device_dayparting for select using (true);
create policy "Allow all write on device dayparting" on public.google_ads_device_dayparting for all using (true);

create policy "Allow all read on auction insights" on public.google_ads_auction_insights for select using (true);
create policy "Allow all write on auction insights" on public.google_ads_auction_insights for all using (true);

-- ============================================================
-- 16. MIGRACIONES INCREMENTALES (Para bases de datos ya existentes)
-- ============================================================

-- Migración v4.9.0: Identidad Real y Prevención Antifraude
ALTER TABLE public.orders_attribution
  ADD COLUMN IF NOT EXISTS customer_name text,
  ADD COLUMN IF NOT EXISTS customer_email text,
  ADD COLUMN IF NOT EXISTS customer_phone text,
  ADD COLUMN IF NOT EXISTS customer_dni text,
  ADD COLUMN IF NOT EXISTS customer_address text,
  ADD COLUMN IF NOT EXISTS customer_postcode text,
  ADD COLUMN IF NOT EXISTS customer_ip text;

CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders_attribution(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders_attribution(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_dni ON public.orders_attribution(customer_dni);
CREATE INDEX IF NOT EXISTS idx_orders_ip ON public.orders_attribution(customer_ip);

-- Migración v4.13.0: Pasarelas y Métodos de Pago
ALTER TABLE public.orders_attribution
  ADD COLUMN IF NOT EXISTS payment_method text,
  ADD COLUMN IF NOT EXISTS payment_method_title text;

CREATE INDEX IF NOT EXISTS idx_orders_payment_method ON public.orders_attribution(payment_method);

-- Migración v4.14.0: Tabla de Facturas y Gastos de Marketplaces
CREATE TABLE IF NOT EXISTS public.client_channel_expenses (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  channel_slug text not null,
  channel_name text not null,
  period_month integer not null,
  period_year integer not null,
  cost_eur numeric(10,2) not null,
  invoice_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_client_channel_period unique (client_id, channel_slug, period_year, period_month)
);

CREATE INDEX IF NOT EXISTS idx_channel_expenses_client on public.client_channel_expenses (client_id, period_year, period_month);

ALTER TABLE public.client_channel_expenses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all read on client channel expenses" ON public.client_channel_expenses;
DROP POLICY IF EXISTS "Allow all write on client channel expenses" ON public.client_channel_expenses;
CREATE POLICY "Allow read on client channel expenses" ON public.client_channel_expenses FOR SELECT USING (true);
CREATE POLICY "Service role manages client channel expenses" ON public.client_channel_expenses FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Migración v4.14.1: Tabla de Auditoría Inmutable de Mutaciones
CREATE TABLE IF NOT EXISTS public.mutations_audit_log (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  user_id uuid,
  action_type text not null,
  target_id text not null,
  target_name text,
  old_value jsonb,
  new_value jsonb,
  applied_by text not null default 'USER',
  status text not null default 'APPLIED',
  google_ads_response jsonb,
  created_at timestamptz not null default now()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_client on public.mutations_audit_log (client_id, created_at desc);

ALTER TABLE public.mutations_audit_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all read on mutations audit log" ON public.mutations_audit_log;
DROP POLICY IF EXISTS "Allow all write on mutations audit log" ON public.mutations_audit_log;
CREATE POLICY "Allow read on mutations audit log" ON public.mutations_audit_log FOR SELECT USING (true);
CREATE POLICY "Service role manages mutations audit log" ON public.mutations_audit_log FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Migración v4.14.5: CRM Comercial y Rescate
ALTER TABLE public.orders_attribution
  ADD COLUMN IF NOT EXISTS lead_status text default 'pending',
  ADD COLUMN IF NOT EXISTS crm_notes text;

