import { cookies } from "next/headers";

import { demoCookieName } from "@/lib/supabase/config";

/**
 * True while the guest demo cookie is present. Data readers then serve mock
 * data and mutations become no-ops, exactly like the env-missing fallback.
 * Signed-in users never stay here: middleware deletes the cookie for them.
 */
export async function isDemoMode(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(demoCookieName)?.value === "1";
}
