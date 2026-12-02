import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

function isUsable(url: string, key: string) {
  if (!url || !key) return false;
  if (url.includes('PASTE_YOUR') || key.includes('PASTE_YOUR')) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = isUsable(rawUrl, rawKey);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Maison Noir] Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env. The UI will render, but database calls will fail.'
  );
}

// Use a syntactically valid placeholder if env is missing so createClient
// doesn't throw at module-load time. Calls will fail at runtime, which is
// the expected behavior until configuration is provided.
const safeUrl = isSupabaseConfigured ? rawUrl : 'https://placeholder.supabase.co';
const safeKey = isSupabaseConfigured ? rawKey : 'placeholder-anon-key';

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
