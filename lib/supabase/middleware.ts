import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  demoCookieName,
  isSupabaseConfigured,
  supabaseAnonKey,
  supabaseUrl,
} from "./config";

const protectedPrefixes = [
  "/dashboard",
  "/transactions",
  "/budgets",
  "/goals",
  "/debts",
  "/recurring",
  "/quests",
  "/achievements",
  "/companion",
  "/settings",
];

const authRoutes = ["/login", "/register"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Verify the JWT claims locally (JWKS) when the project uses asymmetric
  // signing keys; symmetric projects still fall back to Auth inside the SDK.
  // This avoids a Supabase Auth round-trip on every navigation and prefetch.
  let claims: { sub?: unknown } | null = null;
  try {
    const { data, error } = await supabase.auth.getClaims();
    claims = error ? null : (data?.claims ?? null);
  } catch {
    // An unreadable or unverifiable token counts as signed out.
    claims = null;
  }
  const user = claims;

  const path = request.nextUrl.pathname;
  const isProtected = protectedPrefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
  const isAuthRoute = authRoutes.includes(path);
  const isDemo = request.cookies.get(demoCookieName)?.value === "1";

  // Signed-in users never stay in guest demo mode.
  if (user && isDemo) {
    response.cookies.delete(demoCookieName);
  }

  if (!user && isProtected && !isDemo) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
