import { createBrowserClient } from "@supabase/ssr";
import { getAppEnvironment } from "@/lib/config/env";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    throw new Error(
      "Supabase browser client requested outside configured Live Production Mode."
    );
  }
  if (!browserClient) {
    browserClient = createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
  }
  return browserClient;
}
