import { toDateInput } from "@/lib/date-range";
import { achievements as demoAchievements } from "@/lib/data/mock";
import { getXpProgress } from "@/lib/game";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Achievement } from "@/lib/types/finance";

interface AchievementRow {
  id: string;
  name_id: string;
  name_en: string;
  description_id: string;
  description_en: string;
  icon: string;
  rarity: string;
  target: number;
}

interface ProfileRow {
  total_xp: number | null;
  gold: number | null;
  streak_count: number | null;
}

interface SavedRow {
  saved_amount: number | string;
}

interface BudgetRow {
  month: string;
  amount: number | string;
}

interface SummaryRow {
  month: string;
  expense: number | string;
}

interface UserAchievementRow {
  achievement_id: string;
  progress: number;
  unlocked_at: string | null;
}

interface AchievementMetrics {
  transactions: number;
  streak: number;
  gold: number;
  saved: number;
  goodMonths: number;
  level: number;
}

const KNOWN_ICONS: Achievement["icon"][] = [
  "flame",
  "piggy-bank",
  "swords",
  "trophy",
  "shield",
  "star",
  "coins",
  "crown",
];

const KNOWN_RARITIES: Achievement["rarity"][] = ["common", "rare", "epic"];

function toIcon(value: string): Achievement["icon"] {
  return KNOWN_ICONS.find((icon) => icon === value) ?? "star";
}

function toRarity(value: string): Achievement["rarity"] {
  return KNOWN_RARITIES.find((rarity) => rarity === value) ?? "common";
}

/** Derived progress per achievement id; unknown ids stay at 0. */
function achievementProgress(
  id: string,
  target: number,
  metrics: AchievementMetrics,
): number {
  switch (id) {
    case "first_steps":
      return Math.min(target, metrics.transactions);
    case "streak_7":
      return Math.min(target, metrics.streak);
    case "coin_collector":
      return Math.min(target, metrics.gold);
    case "save_10m":
      return Math.min(target, metrics.saved);
    case "budget_hero":
      return Math.min(target, metrics.goodMonths);
    case "level_10":
      return Math.min(target, metrics.level);
    default:
      return 0;
  }
}

/**
 * Achievement board computed from real data: ledger size, hero gold/level,
 * streak, savings goals and finished months under budget. Progress is derived
 * on read; the derived row is then persisted into `user_achievements` so
 * `unlocked_at` becomes a stable fact instead of a value that flips back when
 * gold is spent or a goal is withdrawn.
 */
export async function getAchievements(): Promise<Achievement[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoAchievements;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return demoAchievements;
  }

  const now = new Date();
  const monthStart = toDateInput(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );

  const [
    achievementResult,
    profileResult,
    transactionResult,
    goalResult,
    budgetResult,
    summaryResult,
    userResult,
  ] = await Promise.all([
    supabase
      .from("achievements")
      .select(
        "id, name_id, name_en, description_id, description_en, icon, rarity, target",
      )
      .order("sort_order"),
    supabase
      .from("profiles")
      .select("total_xp, gold, streak_count")
      .eq("id", user.id)
      .maybeSingle<ProfileRow>(),
    supabase
      .from("transactions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase.from("goals").select("saved_amount"),
    supabase.from("budgets").select("month, amount"),
    supabase.from("monthly_summary").select("month, expense"),
    supabase
      .from("user_achievements")
      .select("achievement_id, progress, unlocked_at"),
  ]);

  const profile = profileResult.data;

  // Total budget vs actual expense for every month that already ended. The
  // running month is excluded because it can still flip.
  const budgetByMonth = new Map<string, number>();
  for (const row of (budgetResult.data ?? []) as BudgetRow[]) {
    budgetByMonth.set(
      row.month,
      (budgetByMonth.get(row.month) ?? 0) + (Number(row.amount) || 0),
    );
  }

  const expenseByMonth = new Map<string, number>();
  for (const row of (summaryResult.data ?? []) as SummaryRow[]) {
    expenseByMonth.set(row.month, Number(row.expense) || 0);
  }

  let goodMonths = 0;
  for (const [month, limit] of budgetByMonth) {
    if (month >= monthStart) continue;
    if (limit > 0 && (expenseByMonth.get(month) ?? 0) <= limit) {
      goodMonths += 1;
    }
  }

  const metrics: AchievementMetrics = {
    transactions: transactionResult.count ?? 0,
    streak: profile?.streak_count ?? 0,
    gold: profile?.gold ?? 0,
    saved: ((goalResult.data ?? []) as SavedRow[]).reduce(
      (sum, row) => sum + (Number(row.saved_amount) || 0),
      0,
    ),
    goodMonths,
    level: getXpProgress(profile?.total_xp ?? 0).level,
  };

  const savedById = new Map<string, UserAchievementRow>();
  for (const row of (userResult.data ?? []) as UserAchievementRow[]) {
    savedById.set(row.achievement_id, row);
  }

  const nowIso = new Date().toISOString();
  const board = ((achievementResult.data ?? []) as AchievementRow[]).map(
    (row) => {
      const saved = savedById.get(row.id);
      const computed = achievementProgress(row.id, row.target, metrics);
      // Once earned, an achievement stays earned and stays full.
      const unlockedAt =
        saved?.unlocked_at ?? (computed >= row.target ? nowIso : null);
      const progress = unlockedAt ? Math.max(computed, row.target) : computed;

      return {
        row,
        progress,
        unlockedAt,
        changed:
          !saved ||
          saved.progress !== progress ||
          (unlockedAt !== null && saved.unlocked_at === null),
      };
    },
  );

  const changed = board.filter((entry) => entry.changed);
  if (changed.length > 0) {
    // Best-effort like XP: a failed write must not hide the board.
    await supabase.from("user_achievements").upsert(
      changed.map(({ row, progress, unlockedAt }) => ({
        user_id: user.id,
        achievement_id: row.id,
        progress,
        unlocked_at: unlockedAt,
      })),
      { onConflict: "user_id,achievement_id" },
    );
  }

  return board.map(({ row, progress, unlockedAt }) => ({
    id: row.id,
    name: { id: row.name_id, en: row.name_en },
    description: { id: row.description_id, en: row.description_en },
    icon: toIcon(row.icon),
    rarity: toRarity(row.rarity),
    unlocked: unlockedAt !== null,
    progress,
    target: row.target,
  }));
}
