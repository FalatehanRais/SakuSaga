"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type UpdateProfileResult =
  | { status: "saved" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(40),
});

/** Persist the display name. The email and currency stay read-only for now. */
export async function updateProfile(
  input: unknown,
): Promise<UpdateProfileResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = profileSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return { status: "error", reason: "failed" };
  }

  // The name is rendered by the app shell in the (app) layout.
  revalidatePath("/", "layout");

  return { status: "saved" };
}
