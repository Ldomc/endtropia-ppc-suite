-- Fase 8A (Isla A - M08): Almacenamiento Cloudflare R2 BYOS por tienda
-- Tabla aislada de credenciales S3v4 (acceso exclusivo servidor via createInsForgeAdminClient)

CREATE TABLE public.store_storage_configs (
  store_id uuid PRIMARY KEY REFERENCES public.stores(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'cloudflare_r2' CHECK (provider IN ('cloudflare_r2')),
  account_id text NOT NULL CHECK (account_id ~ '^[a-f0-9]{32}$'),
  bucket_name text NOT NULL CHECK (bucket_name ~ '^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$'),
  access_key_id text NOT NULL CHECK (length(access_key_id) >= 10),
  secret_access_key text NOT NULL CHECK (length(secret_access_key) >= 16),
  cors_configured boolean NOT NULL DEFAULT false,
  lifecycle_configured boolean NOT NULL DEFAULT false,
  last_verified_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_store_storage_configs_immutable_store
  BEFORE UPDATE ON public.store_storage_configs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_store_id_change();

ALTER TABLE public.store_storage_configs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.store_storage_configs FROM PUBLIC, anon, authenticated;
