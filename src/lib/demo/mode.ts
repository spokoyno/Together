/**
 * Local demo mode: fixture data instead of Supabase, for previewing screens without a backend.
 * It can only turn on when no Supabase URL is configured, so deployed builds never use it.
 */
export const DEMO_MODE =
  process.env.NEXT_PUBLIC_TOGETHER_DEMO === "1" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
