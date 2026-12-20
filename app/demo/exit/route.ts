import { NextResponse } from "next/server";

import { demoCookieName } from "@/lib/supabase/config";

/** Leave demo mode (banner link in the app shell) and return to the landing. */
export async function GET() {
  const response = new NextResponse(null, {
    status: 307,
    headers: { Location: "/" },
  });
  response.cookies.delete(demoCookieName);
  return response;
}
