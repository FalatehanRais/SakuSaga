import {
  spendingSeries as demoSpendingSeries,
  summary as demoSummary,
} from "@/lib/data/mock";
import { toDateInput } from "@/lib/date-range";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { MonthlySummary, SpendingPoint } from "@/lib/types/finance";

interface TransactionRow {
  type: string;
  amount: number | string;
  occurred_on: string;
}

interface ContributionRow {
  amount: number | string;
  contributed_on: string;
}

interface Totals {
  income: number;
  expense: number;
}

function monthBounds(reference: Date, offset = 0) {
  const year = reference.getFullYear();
  const month = reference.getMonth() + offset;
  return {
    start: toDateInput(new Date(year, month, 1)),
    end: toDateInput(new Date(year, month + 1, 0)),
  };
}

function changeRatio(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 1;
  return (current - previous) / Math.abs(previous);
}

function emptyTotals(): Totals {
  return { income: 0, expense: 0 };
}

/**
 * Current-month cash flow plus savings from goal contributions, each compared
 * with the previous month. `balance` is this month's income minus expense.
 */
export async function getMonthlySummary(): Promise<MonthlySummary> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoSummary;
  }

  const supabase = await createClient();
  const now = new Date();
  const current = monthBounds(now);
  const previous = monthBounds(now, -1);

  const [transactionsResult, contributionsResult] = await Promise.all([
    supabase
      .from("transactions")
      .select("type, amount, occurred_on")
      .gte("occurred_on", previous.start)
      .lte("occurred_on", current.end),
    supabase
      .from("goal_contributions")
      .select("amount, contributed_on")
      .gte("contributed_on", previous.start)
      .lte("contributed_on", current.end),
  ]);

  const transactionRows = (transactionsResult.data ?? []) as TransactionRow[];
  const contributionRows = (contributionsResult.data ?? []) as ContributionRow[];

  const currentTotals = emptyTotals();
  const previousTotals = emptyTotals();
  let currentSavings = 0;
  let previousSavings = 0;

  for (const row of transactionRows) {
    const bucket = row.occurred_on >= current.start ? currentTotals : previousTotals;
    const key = row.type === "income" ? "income" : "expense";
    bucket[key] += Number(row.amount) || 0;
  }

  for (const row of contributionRows) {
    const amount = Number(row.amount) || 0;
    if (row.contributed_on >= current.start) {
      currentSavings += amount;
    } else {
      previousSavings += amount;
    }
  }

  const balance = currentTotals.income - currentTotals.expense;
  const previousBalance = previousTotals.income - previousTotals.expense;

  return {
    balance,
    income: currentTotals.income,
    expense: currentTotals.expense,
    savings: currentSavings,
    balanceChange: changeRatio(balance, previousBalance),
    incomeChange: changeRatio(currentTotals.income, previousTotals.income),
    expenseChange: changeRatio(currentTotals.expense, previousTotals.expense),
    savingsChange: changeRatio(currentSavings, previousSavings),
  };
}

/** Daily income/expense buckets for the last `days` days, oldest first. */
export async function getSpendingSeries(days = 14): Promise<SpendingPoint[]> {
  const span = Math.max(1, days);
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - (span - 1));

  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoSpendingSeries.slice(-span);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("transactions")
    .select("type, amount, occurred_on")
    .gte("occurred_on", toDateInput(start))
    .lte("occurred_on", toDateInput(end));

  const buckets = new Map<string, SpendingPoint>();
  for (let index = 0; index < span; index += 1) {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    const key = toDateInput(day);
    buckets.set(key, { date: key, income: 0, expense: 0 });
  }

  for (const row of (data ?? []) as TransactionRow[]) {
    const point = buckets.get(row.occurred_on);
    if (!point) continue;
    const key = row.type === "income" ? "income" : "expense";
    point[key] += Number(row.amount) || 0;
  }

  return Array.from(buckets.values());
}
