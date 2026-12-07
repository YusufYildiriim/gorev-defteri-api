import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function readSupabaseConfig(): { url: string; key: string } | null {
  const rawUrl = (
    process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  )?.trim();
  const url = rawUrl?.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

/** Returns true when Supabase URL and API key env vars are present. */
export function isSupabaseConfigured(): boolean {
  return readSupabaseConfig() !== null;
}

/** Creates a server-side Supabase client without persistent session state. */
export function getSupabaseClient(): SupabaseClient {
  const config = readSupabaseConfig();
  if (!config) {
    throw new Error(
      "Supabase ortam değişkenleri eksik (SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
