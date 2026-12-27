import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getAppEnvironment } from "@/lib/config/env";

const PROTECTED_LIVE_ROUTES = [
  "/onboarding",
  "/check-in",
  "/notifications",
  "/followers",
  "/following",
  "/settings",
  "/profile",
];

function isProtectedPath(pathname: string): boolean {
  // /profile/[username] is public, /profile exact is current user's protected profile
  if (pathname === "/profile") return true;
  return PROTECTED_LIVE_ROUTES.some(
    (route) => route !== "/profile" && pathname.startsWith(route)
  );
}

export async function proxy(request: NextRequest) {
  const env = getAppEnvironment();

  // In Demo Mode, never invoke Supabase auth or redirect away from demo workspace
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (!user && isProtectedPath(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|sw.js|offline.html|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
