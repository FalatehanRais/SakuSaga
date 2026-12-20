import { transactions as demoTransactions } from "@/lib/data/mock";
import type { DateRange } from "@/lib/date-range";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Transaction, TransactionType } from "@/lib/types/finance";

interface TransactionRow {
  id: string;
  category_id: string | null;
  debt_id: string | null;
  type: string;
  amount: number | string;
  description: string;
  occurred_on: string;
}

export interface TransactionTotals {
  income: number;
  expense: number;
}

export interface TransactionQuery {
  limit?: number;
  range?: DateRange | null;
}

function toTransaction(row: TransactionRow): Transaction {
  const description = row.description.trim();

  return {
    id: row.id,
    date: row.occurred_on,
    note: { id: description, en: description },
    categoryId: row.category_id ?? "",
    type: row.type === "income" ? "income" : "expense",
    amount: Number(row.amount) || 0,
    debtId: row.debt_id,
  };
}

function inRange(date: string, range?: DateRange | null): boolean {
  if (!range) return true;
  return date >= range.from && date <= range.to;
}

/** Latest transactions for the signed-in user (RLS scoped), optionally by period. */
export async function getTransactions({
  limit = 50,
  range,
}: TransactionQuery = {}): Promise<Transaction[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoTransactions
      .filter((transaction) => inRange(transaction.date, range))
      .slice(0, limit);
  }

  const supabase = await createClient();
  let request = supabase
    .from("transactions")
    .select("id, category_id, debt_id, type, amount, description, occurred_on");

  if (range) {
    request = request
      .gte("occurred_on", range.from)
      .lte("occurred_on", range.to);
  }

  const { data } = await request
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  const rows = (data ?? []) as TransactionRow[];

  return rows.map(toTransaction);
}

/** Income/expense totals, optionally limited to a period. */
export async function getTotalsInRange(
  range?: DateRange | null,
): Promise<TransactionTotals> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoTransactions
      .filter((transaction) => inRange(transaction.date, range))
      .reduce<TransactionTotals>(
        (totals, transaction) => {
          totals[transaction.type] += transaction.amount;
          return totals;
        },
        { income: 0, expense: 0 },
      );
  }

  const supabase = await createClient();
  let request = supabase.from("transactions").select("type, amount");

  if (range) {
    request = request
      .gte("occurred_on", range.from)
      .lte("occurred_on", range.to);
  }

  const { data } = await request;
  const rows = (data ?? []) as Array<Pick<TransactionRow, "type" | "amount">>;

  return rows.reduce<TransactionTotals>(
    (totals, row) => {
      const key: TransactionType =
        row.type === "income" ? "income" : "expense";
      totals[key] += Number(row.amount) || 0;
      return totals;
    },
    { income: 0, expense: 0 },
  );
}
