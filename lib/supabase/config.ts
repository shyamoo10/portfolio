/**
 * Public Supabase settings. The anon key is safe in browser code because
 * row level security rules in the database limit writes to the admin email.
 * Never put the service_role key here.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** The only email that can sign in to /admin and change content. */
export const ADMIN_EMAIL =
  process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "rajshyam151@gmail.com";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const IMAGE_BUCKET = "portfolio-images";
export const DOCUMENT_BUCKET = "portfolio-documents";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
];
export const ALLOWED_PDF_TYPES = ["application/pdf"];
