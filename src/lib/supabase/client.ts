import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEMO_MODE } from "@/lib/demo/mode";

let browserClient: SupabaseClient | undefined;

/** Browser code only uses realtime, auth and uploads; in demo mode they succeed and do nothing. */
function createDemoBrowserClient(): SupabaseClient {
  const channel = {
    on: () => channel,
    subscribe: (callback?: (status: string) => void) => {
      callback?.("SUBSCRIBED");
      return channel;
    },
    send: async () => "ok",
    track: async () => "ok",
    untrack: async () => "ok",
    presenceState: () => ({}),
  };
  const done = async () => ({ data: {}, error: null });
  return {
    channel: () => channel,
    removeChannel: async () => "ok",
    auth: {
      signInWithPassword: done,
      signUp: async () => ({ data: { session: {} }, error: null }),
      resetPasswordForEmail: done,
      updateUser: done,
      signOut: done,
    },
    storage: { from: () => ({ upload: async (path: string) => ({ data: { path }, error: null }) }) },
  } as unknown as SupabaseClient;
}

export function createClient() {
  if (DEMO_MODE) {
    browserClient ??= createDemoBrowserClient();
    return browserClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured.");
  }

  if (!browserClient) {
    browserClient = createBrowserClient(url, key);
  }

  return browserClient;
}
