import { toDateInput } from "@/lib/date-range";
import { GOLD_REWARDS, XP_REWARDS } from "@/lib/game/xp";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

/** How many closed days the lazy budget check looks back. */
const DAILY_BUDGET_LOOKBACK = 7;

interface BudgetTotalRow {
  month: string;
  amount: number | string;
}

interface DayTransactionRow {
  occurred_on: string;
  type: string;
  amount: number | string;
}

interface XpEventRow {
  metadata: Record<string, unknown> | null;
}

export interface XpAward {
  /** Unique per reward, e.g. `transaction:<id>`. Reusing it never pays twice. */
  key: string;
  source: string;
  xp: number;
  gold?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Pay an XP/gold reward at most once per `key` (see `award_xp` migration).
 * Returns false when the reward was already paid, the app runs in demo mode,
 * or the call failed — callers treat XP as best-effort, never as a reason to
 * fail the action that earned it.
 */
export async function awardXp({
  key,
  source,
  xp,
  gold = 0,
  metadata = {},
}: XpAward): Promise<boolean> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return false;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("award_xp", {
    p_source: source,
    p_xp: xp,
    p_gold: gold,
    p_key: key,
    p_metadata: metadata,
  });

  return !error && data === true;
}

/**
 * Pay the "logged a transaction" reward plus the third-entry-of-the-day bonus.
 * The bonus is keyed by date, so it pays once per day regardless of row count.
 */
export async function awardTransactionXp(
  transactionId: string,
  occurredOn: string,
): Promise<void> {
  await awardXp({
    key: `transaction:${transactionId}`,
    source: "transaction.logged",
    xp: XP_REWARDS.logTransaction,
    gold: GOLD_REWARDS.logTransaction,
    metadata: { transaction_id: transactionId },
  });

  if (!isSupabaseConfigured || (await isDemoMode())) {
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  // A new log is the moment a just-closed day can be settled.
  await awardDailyBudgetXp();

  const { count } = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("occurred_on", occurredOn);

  if ((count ?? 0) < 3) {
    return;
  }

  await awardXp({
    key: `daily-log:${occurredOn}`,
    source: "transaction.dailyBonus",
    xp: XP_REWARDS.logThreeInDay,
    gold: GOLD_REWARDS.logThreeInDay,
    metadata: { occurred_on: occurredOn },
  });
}

/**
 * Pay the "finished a day under the daily allowance" reward for every closed
 * day in the last week that has not been paid yet.
 *
 * There is no cron, so this runs lazily when a transaction is logged. Looking
 * back a week means a missed login does not silently drop the reward, and the
 * date key (`budget-day:<date>`) keeps every day payable exactly once.
 */
export async function awardDailyBudgetXp(): Promise<void> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  // Closed days only: today's total can still change.
  const now = new Date();
  const days = Array.from({ length: DAILY_BUDGET_LOOKBACK }, (_, offset) =>
    toDateInput(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset - 1),
    ),
  );

  const from = days[days.length - 1];
  const to = days[0];
  const months = [...new Set(days.map((day) => `${day.slice(0, 7)}-01`))];

  const [budgetResult, transactionResult, paidResult] = await Promise.all([
    supabase.from("budgets").select("month, amount").in("month", months),
    supabase
      .from("transactions")
      .select("occurred_on, type, amount")
      .gte("occurred_on", from)
      .lte("occurred_on", to),
    supabase
      .from("xp_events")
      .select("metadata")
      .eq("source", "budget.daily")
      .gte("created_at", from),
  ]);

  const limitByMonth = new Map<string, number>();
  for (const row of (budgetResult.data ?? []) as BudgetTotalRow[]) {
    limitByMonth.set(
      row.month,
      (limitByMonth.get(row.month) ?? 0) + (Number(row.amount) || 0),
    );
  }

  const spentByDay = new Map<string, number>();
  const loggedDays = new Set<string>();
  for (const row of (transactionResult.data ?? []) as DayTransactionRow[]) {
    loggedDays.add(row.occurred_on);
    if (row.type === "expense") {
      spentByDay.set(
        row.occurred_on,
        (spentByDay.get(row.occurred_on) ?? 0) + (Number(row.amount) || 0),
      );
    }
  }

  const paidKeys = new Set<string>();
  for (const row of (paidResult.data ?? []) as XpEventRow[]) {
    const key = row.metadata?.key;
    if (typeof key === "string") {
      paidKeys.add(key);
    }
  }

  for (const day of days) {
    const key = `budget-day:${day}`;

    // A day with no ledger row is not evidence of discipline, just of absence.
    if (!loggedDays.has(day) || paidKeys.has(key)) {
      continue;
    }

    const limit = limitByMonth.get(`${day.slice(0, 7)}-01`) ?? 0;
    if (limit <= 0) {
      continue;
    }

    const [year, month] = day.split("-").map(Number);
    const allowance = limit / new Date(year, month, 0).getDate();
    const spent = spentByDay.get(day) ?? 0;

    if (spent > allowance) {
      continue;
    }

    await awardXp({
      key,
      source: "budget.daily",
      xp: XP_REWARDS.stayUnderDailyBudget,
      gold: GOLD_REWARDS.stayUnderDailyBudget,
      metadata: { date: day, spent, allowance: Math.round(allowance) },
    });
  }
}

/**
 * Take back the reward a logged transaction earned, but only when it was paid.
 * Used whenever a ledger row disappears outside `deleteTransaction` (debt
 * cascade delete), so logging and deleting cannot be farmed for XP.
 */
export async function revertTransactionXp(
  transactionId: string,
): Promise<boolean> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return false;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data: awarded } = await supabase
    .from("xp_events")
    .select("id")
    .eq("user_id", user.id)
    .contains("metadata", { key: `transaction:${transactionId}` })
    .maybeSingle<{ id: string }>();

  if (!awarded) {
    return false;
  }

  return awardXp({
    key: `transaction:${transactionId}:reverted`,
    source: "transaction.reverted",
    xp: -XP_REWARDS.logTransaction,
    gold: -GOLD_REWARDS.logTransaction,
    metadata: { transaction_id: transactionId },
  });
}
