import { goals as demoGoals } from "@/lib/data/mock";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Goal } from "@/lib/types/finance";

interface GoalRow {
  id: string;
  name: string;
  target_amount: number | string;
  saved_amount: number | string;
  deadline: string | null;
  icon: string;
  status: string;
}

interface ContributionRow {
  goal_id: string;
  amount: number | string;
}

const GOAL_ICONS = ["shield", "plane", "laptop", "home", "gift"] as const;

function toIcon(value: string): Goal["icon"] {
  return GOAL_ICONS.includes(value as Goal["icon"])
    ? (value as Goal["icon"])
    : "shield";
}

/** Goals owned by the signed-in user, with progress from contribution rows. */
export async function getGoals(): Promise<Goal[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoGoals;
  }

  const supabase = await createClient();
  const [goalResult, contributionResult] = await Promise.all([
    supabase
      .from("goals")
      .select("id, name, target_amount, saved_amount, deadline, icon, status")
      .neq("status", "archived")
      .order("created_at", { ascending: true }),
    supabase.from("goal_contributions").select("goal_id, amount"),
  ]);

  const goalRows = (goalResult.data ?? []) as GoalRow[];
  const contributionRows = (contributionResult.data ?? []) as ContributionRow[];

  const savedByGoal = new Map<string, number>();
  for (const row of contributionRows) {
    savedByGoal.set(
      row.goal_id,
      (savedByGoal.get(row.goal_id) ?? 0) + (Number(row.amount) || 0),
    );
  }

  return goalRows.map((row) => {
    const target = Number(row.target_amount) || 0;
    const saved =
      savedByGoal.get(row.id) ?? (Number(row.saved_amount) || 0);

    return {
      id: row.id,
      name: { id: row.name, en: row.name },
      target,
      saved,
      deadline: row.deadline,
      icon: toIcon(row.icon),
      status:
        row.status === "completed" || (target > 0 && saved >= target)
          ? "done"
          : "active",
    };
  });
}
