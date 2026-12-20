"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isDateInput } from "@/lib/date-range";
import { awardTransactionXp, revertTransactionXp } from "@/lib/data/xp";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type DebtMutationResult =
  | { status: "saved" }
  | { status: "deleted" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

export interface CreateDebtInput {
  counterparty: unknown;
  direction: unknown;
  amount: unknown;
  dueDate: unknown;
  note: unknown;
}

export interface UpdateDebtInput extends CreateDebtInput {
  id: unknown;
}

export interface PayDebtInput {
  id: unknown;
  amount: unknown;
  description: unknown;
}

const createDebtSchema = z.object({
  counterparty: z.string().trim().min(2).max(60),
  direction: z.enum(["payable", "receivable"]),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
  dueDate: z.string().trim(),
  note: z.string().trim().max(120),
});

const updateDebtSchema = z.object({
  id: z.string().uuid(),
  counterparty: z.string().trim().min(2).max(60),
  direction: z.enum(["payable", "receivable"]),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
  dueDate: z.string().trim(),
  note: z.string().trim().max(120),
});

const payDebtSchema = z.object({
  id: z.string().uuid(),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
  description: z.string().trim().min(1).max(120),
});

interface DebtRow {
  id: string;
  amount: number | string;
  paid_amount: number | string;
  status: string;
  direction: string;
  counterparty: string;
}

function revalidateDebts() {
  revalidatePath("/debts");
  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
}

export async function createDebt(
  input: CreateDebtInput,
): Promise<DebtMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = createDebtSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "error", reason: "invalid" };
  }

  const dueDate = parsed.data.dueDate;
  if (dueDate && !isDateInput(dueDate)) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  const { error } = await supabase.from("debts").insert({
    user_id: user.id,
    counterparty: parsed.data.counterparty,
    direction: parsed.data.direction,
    amount: parsed.data.amount,
    due_date: dueDate || null,
    note: parsed.data.note || null,
    status: "active",
  });

  if (error) {
    return { status: "error", reason: "failed" };
  }

  revalidateDebts();

  return { status: "saved" };
}

export async function payDebt(
  input: PayDebtInput,
): Promise<DebtMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = payDebtSchema.safeParse(input);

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

  // RLS hides other users' debts; the explicit filter documents ownership.
  const { data: debt } = await supabase
    .from("debts")
    .select("id, amount, paid_amount, status, direction, counterparty")
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .maybeSingle<DebtRow>();

  if (!debt || debt.status === "settled") {
    return { status: "error", reason: "invalid" };
  }

  const total = Number(debt.amount) || 0;
  const previouslyPaid = Number(debt.paid_amount) || 0;
  const remaining = Math.max(0, total - previouslyPaid);
  const applied = Math.min(remaining, parsed.data.amount);

  if (applied <= 0) {
    return { status: "error", reason: "invalid" };
  }

  let transactionId: string | null = null;
  let transactionDate: string | null = null;

  // Paying a payable debt is real spending, so mirror it into the ledger.
  // Receivables are money coming in; the user asked to only record expenses.
  if (debt.direction === "payable") {
    const { data: existingCategory } = await supabase
      .from("categories")
      .select("id")
      .eq("user_id", user.id)
      .eq("type", "expense")
      .eq("name", "Hutang")
      .maybeSingle<{ id: string }>();

    let categoryId = existingCategory?.id ?? null;

    if (!categoryId) {
      const { data: createdCategory } = await supabase
        .from("categories")
        .insert({
          user_id: user.id,
          name: "Hutang",
          name_en: "Debt",
          icon: "piggy-bank",
          color: "#a63a28",
          type: "expense",
          is_default: false,
        })
        .select("id")
        .maybeSingle<{ id: string }>();

      categoryId = createdCategory?.id ?? null;
    }

    const { data: transaction, error: transactionError } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        category_id: categoryId,
        debt_id: debt.id,
        type: "expense",
        amount: applied,
        description: parsed.data.description,
      })
      .select("id, occurred_on")
      .maybeSingle<{ id: string; occurred_on: string }>();

    if (transactionError) {
      return { status: "error", reason: "failed" };
    }

    transactionId = transaction?.id ?? null;
    transactionDate = transaction?.occurred_on ?? null;
  }

  const { error } = await supabase
    .from("debts")
    .update({
      paid_amount: previouslyPaid + applied,
      status: previouslyPaid + applied >= total ? "settled" : "active",
    })
    .eq("id", debt.id)
    .eq("user_id", user.id);

  if (error) {
    // Keep the ledger consistent if the debt update failed.
    if (transactionId) {
      await supabase
        .from("transactions")
        .delete()
        .eq("id", transactionId)
        .eq("user_id", user.id);
    }

    return { status: "error", reason: "failed" };
  }

  if (transactionId && transactionDate) {
    await awardTransactionXp(transactionId, transactionDate);
  }

  revalidateDebts();

  return { status: "saved" };
}

export async function updateDebt(
  input: UpdateDebtInput,
): Promise<DebtMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = updateDebtSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "error", reason: "invalid" };
  }

  const dueDate = parsed.data.dueDate;
  if (dueDate && !isDateInput(dueDate)) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  // RLS hides other users' debts; the explicit filter documents ownership.
  const { data: debt } = await supabase
    .from("debts")
    .select("id, direction, paid_amount")
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .maybeSingle<{
      id: string;
      direction: string;
      paid_amount: number | string;
    }>();

  if (!debt) {
    return { status: "error", reason: "invalid" };
  }

  const paid = Number(debt.paid_amount) || 0;

  // Payments already created expense transactions for this direction.
  if (paid > 0 && parsed.data.direction !== debt.direction) {
    return { status: "error", reason: "invalid" };
  }

  const nextPaid = Math.min(paid, parsed.data.amount);

  const { data, error } = await supabase
    .from("debts")
    .update({
      counterparty: parsed.data.counterparty,
      direction: parsed.data.direction,
      amount: parsed.data.amount,
      paid_amount: nextPaid,
      due_date: dueDate || null,
      note: parsed.data.note || null,
      status: nextPaid >= parsed.data.amount ? "settled" : "active",
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  revalidateDebts();

  return { status: "saved" };
}

export async function deleteDebt(
  id: unknown,
  deleteTransactions: unknown = false,
): Promise<DebtMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsedId = z.string().uuid().safeParse(id);
  const parsedFlag = z.boolean().safeParse(deleteTransactions);

  if (!parsedId.success) {
    return { status: "error", reason: "invalid" };
  }

  const shouldDeleteTransactions = parsedFlag.success && parsedFlag.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  // Capture the linked payments before deleting the debt, because the
  // transactions.debt_id foreign key is set to null by the delete.
  const { data: linked } = await supabase
    .from("transactions")
    .select("id")
    .eq("debt_id", parsedId.data)
    .eq("user_id", user.id);

  const linkedIds = (linked ?? []).map((row) => row.id);

  const { data, error } = await supabase
    .from("debts")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  // Opt-in cascade: the user asked to also clear the payment ledger rows.
  if (shouldDeleteTransactions && linkedIds.length > 0) {
    const { error: transactionError } = await supabase
      .from("transactions")
      .delete()
      .in("id", linkedIds)
      .eq("user_id", user.id);

    if (transactionError) {
      return { status: "error", reason: "failed" };
    }

    // Those rows earned XP when they were written; deleting them must not
    // leave the reward behind, or pay/delete could be farmed.
    for (const transactionId of linkedIds) {
      await revertTransactionXp(transactionId);
    }
  }

  revalidateDebts();

  return { status: "deleted" };
}
