// Both Supabase URL and publishable (anon) key are public by design and safe
// to ship in client code when Row Level Security is enabled on the backend.
// NEVER place the service_role key here.
// Local development can point at a local Supabase through .env.local
// (VITE_MERLIN_SUPABASE_URL / VITE_MERLIN_SUPABASE_ANON_KEY); .env.local is not committed.
export const SUPABASE_URL: string = import.meta.env.VITE_MERLIN_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_MERLIN_SUPABASE_ANON_KEY ?? "";

export const isMerlinConfigured =
  SUPABASE_URL.trim().length > 0 && SUPABASE_ANON_KEY.trim().length > 0;
