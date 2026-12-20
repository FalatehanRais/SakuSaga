"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getQuests } from "@/lib/data/quests";
import { awardXp } from "@/lib/data/xp";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type ClaimQuestResult =
  | { status: "claimed" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

/**
 * Claim a finished quest once per period. Progress is recomputed from the
 * ledger here, so the button state alone can never unlock a reward.
 */
export async function claimQuest(id: unknown): Promise<ClaimQuestResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsedId = z.string().uuid().safeParse(id);

  if (!parsedId.success) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  const quests = await getQuests();
  const quest = quests.find((item) => item.id === parsedId.data);

  if (!quest || quest.claimed || quest.current < quest.target) {
    return { status: "error", reason: "invalid" };
  }

  // Paid before the row flips: if the update loses a race the key above stops
  // a second payment, and a failed reward must never block the claim.
  await awardXp({
    key: `quest:${quest.id}`,
    source: "quest.claimed",
    xp: quest.rewardXp,
    gold: quest.rewardGold,
    metadata: { quest_id: quest.id },
  });

  const { data, error } = await supabase
    .from("user_quests")
    .update({ progress: quest.current, claimed_at: new Date().toISOString() })
    .eq("id", quest.id)
    .eq("user_id", user.id)
    .is("claimed_at", null)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  revalidatePath("/quests");
  revalidatePath("/dashboard");

  return { status: "claimed" };
}
