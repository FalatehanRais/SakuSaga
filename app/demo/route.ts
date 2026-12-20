import { NextResponse } from "next/server";

import { demoCookieName, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Same-origin redirect with a relative Location so tunnels/proxies keep working. */
function redirectTo(path: string) {
  return new NextResponse(null, { status: 307, headers: { Location: path } });
}

/**
 * Landing "View Demo" buttons point here: guests get the demo cookie and land
 * on the mock dashboard. Signed-in users skip demo mode entirely.
 */
export async function GET() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      return redirectTo("/dashboard");
    }
  }

  const response = redirectTo("/dashboard");
  response.cookies.set(demoCookieName, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  return response;
}
