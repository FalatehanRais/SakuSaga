"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { awardXp } from "@/lib/data/xp";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type ClaimBossRewardResult =
  | { status: "claimed" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

const claimBossRewardSchema = z.object({
  month: z.string().trim(),
});

/**
 * Claim the monthly boss reward once. Idempotent via `boss:<month>` key in
 * `xp_events.metadata`. Only payable when the boss is defeated and the reward
 * has not been claimed yet.
 */
export async function claimBossReward(
  input: unknown,
): Promise<ClaimBossRewardResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = claimBossRewardSchema.safeParse(input);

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

  const { data: battle } = await supabase
    .from("boss_battles")
    .select("id, status, reward_claimed_at, max_hp, hp")
    .eq("user_id", user.id)
    .eq("month", parsed.data.month)
    .maybeSingle<{
      id: string;
      status: string;
      reward_claimed_at: string | null;
      max_hp: number | string;
      hp: number | string;
    }>();

  if (!battle) {
    return { status: "error", reason: "invalid" };
  }

  if (battle.status !== "defeated") {
    return { status: "error", reason: "invalid" };
  }

  if (battle.reward_claimed_at) {
    return { status: "error", reason: "invalid" };
  }

  const maxHp = Number(battle.max_hp) || 0;
  const rewardXp = maxHp > 0 ? 500 : 0;
  const rewardGold = maxHp > 0 ? 150 : 0;

  const paid = await awardXp({
    key: `boss:${parsed.data.month}`,
    source: "boss.defeated",
    xp: rewardXp,
    gold: rewardGold,
    metadata: {
      battle_id: battle.id,
      month: parsed.data.month,
      max_hp: maxHp,
    },
  });

  if (!paid) {
    // Already claimed (idempotency key collision). Mark as claimed anyway.
    await supabase
      .from("boss_battles")
      .update({ reward_claimed_at: new Date().toISOString() })
      .eq("id", battle.id)
      .eq("user_id", user.id);

    revalidatePath("/budgets");
    revalidatePath("/dashboard");

    return { status: "claimed" };
  }

  const { error } = await supabase
    .from("boss_battles")
    .update({ reward_claimed_at: new Date().toISOString() })
    .eq("id", battle.id)
    .eq("user_id", user.id);

  if (error) {
    return { status: "error", reason: "failed" };
  }

  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { status: "claimed" };
}
