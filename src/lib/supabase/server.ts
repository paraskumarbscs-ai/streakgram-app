import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getAppEnvironment } from "@/lib/config/env";

export async function createSupabaseServerClient() {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    throw new Error(
      "Supabase server client requested outside configured Live Production Mode."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called inside a Server Component; cookie mutation handled in proxy.ts
        }
      },
    },
  });
}
