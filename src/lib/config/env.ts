export type AppMode = "demo" | "live";

export interface AppEnvironment {
  mode: AppMode;
  appName: string;
  appUrl: string;
  supabaseConfigured: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  configurationError: string | null;
}

function isNonPlaceholder(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes("your-project") || trimmed.includes("your-anon-key")) {
    return false;
  }
  return true;
}

export function getAppEnvironment(): AppEnvironment {
  const rawMode = process.env.NEXT_PUBLIC_APP_MODE?.trim().toLowerCase();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const supabaseConfigured =
    isNonPlaceholder(supabaseUrl) && isNonPlaceholder(supabaseAnonKey);

  let mode: AppMode;
  let configurationError: string | null = null;

  if (rawMode === "live") {
    mode = "live";
    if (!supabaseConfigured) {
      configurationError =
        "Live Production Mode is enabled (NEXT_PUBLIC_APP_MODE=live), but NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are missing.";
    }
  } else if (rawMode === "demo") {
    mode = "demo";
  } else {
    // Explicit deterministic startup resolution when NEXT_PUBLIC_APP_MODE is unset:
    // uses Live Mode only if both Supabase credentials are configured; otherwise Demo Mode.
    mode = supabaseConfigured ? "live" : "demo";
  }

  return {
    mode,
    appName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "StreakGram",
    appUrl:
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"),
    supabaseConfigured,
    supabaseUrl,
    supabaseAnonKey,
    configurationError,
  };
}
