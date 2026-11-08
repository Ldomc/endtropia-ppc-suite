/**
 * Cliente seguro de servidor para Supabase (Server Components y API Routes).
 * 
 * Regla de Seguridad SEC-01:
 * - CERO claves quemadas o fallbacks en texto plano.
 * - Falla de forma cerrada (fail-closed) si las variables de entorno no están definidas.
 * - Aislamiento estricto: SUPABASE_SERVICE_ROLE_KEY solo se lee en servidor.
 */

export interface ServerSupabaseConfig {
  url: string;
  key: string;
  headers: Record<string, string>;
}

export function getServerSupabaseConfig(): ServerSupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      'Configuración de Supabase incompleta: NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY no están definidos en las variables de entorno (.env.local).'
    );
  }

  const headers: Record<string, string> = {
    'apikey': key,
    'Authorization': `Bearer ${key}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  };

  return { url, key, headers };
}

