import {
  boss as demoBoss,
  budgets as demoBudgets,
} from "@/lib/data/mock";
import { toDateInput } from "@/lib/date-range";
import { computeBossState } from "@/lib/game";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import type {
  Budget,
  Boss,
  Category,
  Localized,
} from "@/lib/types/finance";

interface BudgetRow {
  category_id: string;
  amount: number | string;
}

interface ExpenseRow {
  category_id: string | null;
  amount: number | string;
  occurred_on: string;
}

export interface BudgetOverview {
  items: Array<Budget & { category: Category }>;
  totalLimit: number;
  totalSpent: number;
  remaining: number;
  boss: Boss | null;
  /** Status of the persisted boss battle row: active, defeated, or failed. */
  bossStatus: string | null;
  /** True if the boss reward has already been claimed this month. */
  rewardClaimed: boolean;
}

function joinCategories(
  budgets: Budget[],
  categories: Category[],
): Array<Budget & { category: Category }> {
  return budgets.flatMap((budget) => {
    const category = categories.find((item) => item.id === budget.categoryId);
    return category ? [{ ...budget, category }] : [];
  });
}

/**
 * Current-month budgets joined with categories and actual spending. The boss
 * gains HP equal to the total limit and loses one day's worth of HP for every
 * elapsed day spent at or below the daily allowance.
 */
export async function getBudgetOverview({
  categories,
  bossName,
}: {
  /** Accepts a pending promise so category loading overlaps the budget queries. */
  categories: Category[] | Promise<Category[]>;
  bossName: Localized;
}): Promise<BudgetOverview> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    const items = joinCategories(demoBudgets, await categories);
    const totalLimit = items.reduce((sum, item) => sum + item.limit, 0);
    const totalSpent = items.reduce((sum, item) => sum + item.spent, 0);

    return {
      items,
      totalLimit,
      totalSpent,
      remaining: totalLimit - totalSpent,
      boss: demoBoss,
      bossStatus: "active",
      rewardClaimed: false,
    };
  }

  const supabase = await createClient();
  const now = new Date();
  const monthStart = toDateInput(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const monthEnd = toDateInput(
    new Date(now.getFullYear(), now.getMonth() + 1, 0),
  );

  const [resolvedCategories, budgetResult, expenseResult, battleResult] =
    await Promise.all([
      categories,
      supabase
        .from("budgets")
        .select("category_id, amount")
        .eq("month", monthStart),
      supabase
        .from("transactions")
        .select("category_id, amount, occurred_on")
        .eq("type", "expense")
        .gte("occurred_on", monthStart)
        .lte("occurred_on", monthEnd),
      supabase
        .from("boss_battles")
        .select("status, reward_claimed_at")
        .eq("month", monthStart)
        .maybeSingle<{ status: string; reward_claimed_at: string | null }>(),
    ]);

  const budgetRows = (budgetResult.data ?? []) as BudgetRow[];
  const expenseRows = (expenseResult.data ?? []) as ExpenseRow[];
  let battleRow = battleResult.data;

  const spentByCategory = new Map<string, number>();
  const spentByDay = new Map<string, number>();

  for (const row of expenseRows) {
    const amount = Number(row.amount) || 0;
    if (row.category_id) {
      spentByCategory.set(
        row.category_id,
        (spentByCategory.get(row.category_id) ?? 0) + amount,
      );
    }
    spentByDay.set(row.occurred_on, (spentByDay.get(row.occurred_on) ?? 0) + amount);
  }

  const items = joinCategories(
    budgetRows.map((row) => ({
      categoryId: row.category_id,
      limit: Number(row.amount) || 0,
      spent: spentByCategory.get(row.category_id) ?? 0,
    })),
    resolvedCategories,
  ).sort((a, b) => b.spent - a.spent);

  const totalLimit = items.reduce((sum, item) => sum + item.limit, 0);
  // "Terpakai" covers every expense of the month, so it matches the dashboard
  // and the boss damage instead of silently dropping unbudgeted categories.
  const totalSpent = expenseRows.reduce(
    (sum, row) => sum + (Number(row.amount) || 0),
    0,
  );

  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).getDate();
  const elapsedDays = Math.min(now.getDate(), daysInMonth);
  const dailyBudget = totalLimit / daysInMonth;
  let goodDays = 0;

  for (let day = 1; day <= elapsedDays; day += 1) {
    const date = toDateInput(new Date(now.getFullYear(), now.getMonth(), day));
    if ((spentByDay.get(date) ?? 0) <= dailyBudget) {
      goodDays += 1;
    }
  }

  const boss =
    totalLimit > 0
      ? computeBossState({
          name: bossName,
          monthlyBudget: totalLimit,
          daysInMonth,
          goodDays,
          daysLeft: daysInMonth - elapsedDays,
        })
      : null;

  // Ensure a boss_battles row exists for the current month when a budget is set.
  // Status follows the computed HP: defeated when hp <= 0, otherwise active.
  if (boss && totalLimit > 0 && !battleRow) {
    const user = await getAuthUser();
    if (user) {
      const status = boss.hp <= 0 ? "defeated" : "active";
      const { data: inserted } = await supabase
        .from("boss_battles")
        .insert({
          user_id: user.id,
          month: monthStart,
          max_hp: boss.maxHp,
          hp: boss.hp,
          status,
        })
        .select("status, reward_claimed_at")
        .maybeSingle<{ status: string; reward_claimed_at: string | null }>();

      battleRow = inserted ?? { status, reward_claimed_at: null };
    }
  }

  return {
    items,
    totalLimit,
    totalSpent,
    remaining: totalLimit - totalSpent,
    boss,
    bossStatus: battleRow?.status ?? null,
    rewardClaimed: Boolean(battleRow?.reward_claimed_at),
  };
}
