import { debts as demoDebts } from "@/lib/data/mock";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Debt } from "@/lib/types/finance";

interface DebtRow {
  id: string;
  counterparty: string;
  direction: string;
  amount: number | string;
  paid_amount: number | string;
  due_date: string | null;
  note: string | null;
  status: string;
}

/** Debts and receivables for the signed-in user (RLS scoped). */
export async function getDebts(): Promise<Debt[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoDebts;
  }

  const supabase = await createClient();
  const [debtResult, linkedResult] = await Promise.all([
    supabase
      .from("debts")
      .select(
        "id, counterparty, direction, amount, paid_amount, due_date, note, status",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("transactions")
      .select("debt_id")
      .not("debt_id", "is", null),
  ]);

  const rows = (debtResult.data ?? []) as DebtRow[];
  const linkedRows = (linkedResult.data ?? []) as Array<{
    debt_id: string | null;
  }>;

  const paymentsByDebt = new Map<string, number>();
  for (const row of linkedRows) {
    if (!row.debt_id) continue;
    paymentsByDebt.set(row.debt_id, (paymentsByDebt.get(row.debt_id) ?? 0) + 1);
  }

  return rows.map((row) => {
    const note = row.note?.trim() ?? "";

    return {
      id: row.id,
      counterparty: row.counterparty,
      note: { id: note, en: note },
      direction: row.direction === "receivable" ? "receivable" : "payable",
      amount: Number(row.amount) || 0,
      paid: Number(row.paid_amount) || 0,
      dueDate: row.due_date,
      status: row.status === "settled" ? "settled" : "active",
      paymentCount: paymentsByDebt.get(row.id) ?? 0,
    };
  });
}
