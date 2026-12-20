"use server";

import { redirect } from "next/navigation";

import { isDemoMode } from "@/lib/demo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type DeleteAccountResult =
  | { status: "demo" }
  | { status: "error"; reason: "unauthorized" | "failed" };

/**
 * Permanently delete the signed-in user's account and every row that cascades
 * from auth.users. Runs through the `delete_own_account` RPC so no service
 * role key is needed in the app.
 */
export async function deleteAccount(): Promise<DeleteAccountResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  const { error } = await supabase.rpc("delete_own_account");

  if (error) {
    return { status: "error", reason: "failed" };
  }

  // The user row is gone, so clear the local cookies without a server call.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
