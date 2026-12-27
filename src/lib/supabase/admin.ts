import { createClient } from "@supabase/supabase-js";
import { getAppEnvironment } from "@/lib/config/env";

export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin Supabase client must never be used in the browser.");
  }
  const env = getAppEnvironment();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!env.supabaseConfigured || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY and Supabase URL are required for server admin operations."
    );
  }

  return createClient(env.supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
