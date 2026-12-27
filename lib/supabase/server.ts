import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

import {
  requireSupabaseConfig,
  supabaseAnonKey,
  supabaseUrl,
} from "./config";

export interface AuthUser {
  id: string;
  email: string | null;
}

/**
 * One Supabase client per request, shared by layout data, page data and
 * actions so cookies are read once and GoTrue state is reused.
 */
export const createClient = cache(async () => {
  requireSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component: the middleware refreshes the
          // session cookie instead.
        }
      },
    },
  });
});

/**
 * Signed-in user verified from the session JWT. With asymmetric signing keys
 * getClaims() verifies the signature locally (JWKS is cached by supabase-js),
 * avoiding an Auth network round-trip on every render; symmetric projects
 * fall back to Auth verification inside supabase-js. Cached per request so the
 * layout, page and data readers share a single verification.
 */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims) {
      return null;
    }

    const id = typeof data.claims.sub === "string" ? data.claims.sub : "";
    if (!id) {
      return null;
    }

    const email =
      typeof data.claims.email === "string" ? data.claims.email : null;

    return { id, email };
  } catch {
    // A malformed or unverifiable token is treated as signed out.
    return null;
  }
});
