/**
 * Public Supabase settings. These values are safe in browser code because
 * row level security rules in the database limit writes to people listed in
 * the private "admins" table. Never put a service_role or secret key here.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Hostname used by next/image for uploaded images. Empty when not configured. */
export function getSupabaseHostname(): string {
  try {
    return new URL(SUPABASE_URL).hostname;
  } catch {
    return "";
  }
}
