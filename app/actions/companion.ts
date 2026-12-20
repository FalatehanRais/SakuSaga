"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { COMPANION_ITEM_IDS, COMPANION_ITEMS } from "@/lib/companion";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type FeedCompanionResult =
  | { status: "fed" }
  | { status: "poor" }
  | { status: "demo" }
  | { status: "error"; reason: "unauthorized" | "failed" };

export type BuyCompanionItemResult =
  | { status: "bought" }
  | { status: "owned" }
  | { status: "poor" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

const buyItemSchema = z.object({
  itemId: z.enum(COMPANION_ITEM_IDS),
});

/**
 * Feed companion: costs 20 gold, boosts mood temporarily.
 * Payment goes through the atomic `spend_gold` RPC, so two simultaneous
 * feeds cannot both pass on the same balance. The mood bump stays
 * best-effort: a failed mood update still leaves gold deducted (intentional
 * — the user spent the coin, companion should be fed).
 */
export async function feedCompanion(): Promise<FeedCompanionResult> {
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

  const { data: paid, error: payError } = await supabase.rpc("spend_gold", {
    p_amount: 20,
  });

  if (payError) {
    return { status: "error", reason: "failed" };
  }

  if (paid !== true) {
    return { status: "poor" };
  }

  // Boost mood (cap at 100). Best-effort; never rolls back gold.
  await supabase
    .from("companions")
    .update({
      mood: 100,
      last_fed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id);

  revalidatePath("/companion");
  revalidatePath("/dashboard");

  return { status: "fed" };
}

/**
 * Buy a shop item with gold. Ownership is written first (primary key blocks a
 * second copy), then `spend_gold` pays atomically; if the balance is short the
 * ownership row is removed again, so gold can never go negative and a failed
 * purchase leaves nothing behind.
 */
export async function buyCompanionItem(
  input: unknown,
): Promise<BuyCompanionItemResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = buyItemSchema.safeParse(input);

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

  const itemId = parsed.data.itemId;
  const price = COMPANION_ITEMS[itemId];

  const { error: ownError } = await supabase
    .from("companion_items")
    .insert({ user_id: user.id, item_id: itemId, price });

  if (ownError) {
    return ownError.code === "23505"
      ? { status: "owned" }
      : { status: "error", reason: "failed" };
  }

  const { data: paid, error: payError } = await supabase.rpc("spend_gold", {
    p_amount: price,
  });

  if (payError || paid !== true) {
    await supabase
      .from("companion_items")
      .delete()
      .eq("user_id", user.id)
      .eq("item_id", itemId);

    return payError
      ? { status: "error", reason: "failed" }
      : { status: "poor" };
  }

  revalidatePath("/companion");
  revalidatePath("/dashboard");

  return { status: "bought" };
}
