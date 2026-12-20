"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { awardTransactionXp, revertTransactionXp } from "@/lib/data/xp";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type TransactionMutationResult =
  | { status: "saved" }
  | { status: "deleted" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

export interface TransactionInput {
  type: unknown;
  amount: unknown;
  description: unknown;
  categoryId: unknown;
}

export interface UpdateTransactionInput extends TransactionInput {
  id: unknown;
}

export type CreateTransactionResult = TransactionMutationResult;
export type UpdateTransactionResult = TransactionMutationResult;
export type DeleteTransactionResult = TransactionMutationResult;

const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
  description: z.string().trim().min(1).max(120),
  categoryId: z.string().uuid(),
});

const idSchema = z.string().uuid();

interface TransactionRow {
  id: string;
  amount: number | string;
  debt_id: string | null;
}

interface DebtPaymentRow {
  id: string;
  amount: number | string;
  paid_amount: number | string;
  status: string;
}

interface DebtSnapshot {
  id: string;
  paid: number;
  status: "active" | "settled";
}

function revalidateTransactions() {
  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/budgets");
  revalidatePath("/debts");
}

export async function createTransaction(
  input: TransactionInput,
): Promise<CreateTransactionResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = transactionSchema.safeParse(input);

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

  // RLS hides other users' categories, so this also blocks cross-user ids.
  const { data: category } = await supabase
    .from("categories")
    .select("id, type")
    .eq("id", parsed.data.categoryId)
    .maybeSingle<{ id: string; type: string }>();

  if (!category || category.type !== parsed.data.type) {
    return { status: "error", reason: "invalid" };
  }

  const { data: saved, error } = await supabase
    .from("transactions")
    .insert({
      user_id: user.id,
      category_id: category.id,
      type: parsed.data.type,
      amount: parsed.data.amount,
      description: parsed.data.description,
    })
    .select("id, occurred_on")
    .maybeSingle<{ id: string; occurred_on: string }>();

  if (error || !saved) {
    return { status: "error", reason: "failed" };
  }

  await awardTransactionXp(saved.id, saved.occurred_on);

  revalidateTransactions();

  return { status: "saved" };
}

export async function updateTransaction(
  input: UpdateTransactionInput,
): Promise<UpdateTransactionResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = transactionSchema.safeParse(input);
  const id = idSchema.safeParse(input.id);

  if (!parsed.success || !id.success) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  const { data: category } = await supabase
    .from("categories")
    .select("id, type")
    .eq("id", parsed.data.categoryId)
    .maybeSingle<{ id: string; type: string }>();

  if (!category || category.type !== parsed.data.type) {
    return { status: "error", reason: "invalid" };
  }

  // Load the current row so debt-linked payments stay in sync with the debt.
  const { data: existing } = await supabase
    .from("transactions")
    .select("id, amount, debt_id")
    .eq("id", id.data)
    .eq("user_id", user.id)
    .maybeSingle<TransactionRow>();

  if (!existing) {
    return { status: "error", reason: "invalid" };
  }

  let debtSnapshot: DebtSnapshot | null = null;

  if (existing.debt_id) {
    // A debt payment is always an outflow; switching it to income would
    // leave the debt record pointing at the wrong kind of ledger entry.
    if (parsed.data.type !== "expense") {
      return { status: "error", reason: "invalid" };
    }

    const { data: debt } = await supabase
      .from("debts")
      .select("id, amount, paid_amount, status")
      .eq("id", existing.debt_id)
      .eq("user_id", user.id)
      .maybeSingle<DebtPaymentRow>();

    if (!debt) {
      return { status: "error", reason: "invalid" };
    }

    const total = Number(debt.amount) || 0;
    const paid = Number(debt.paid_amount) || 0;
    const previousAmount = Number(existing.amount) || 0;
    const nextPaid = Math.min(
      total,
      Math.max(0, paid + (parsed.data.amount - previousAmount)),
    );

    if (nextPaid !== paid) {
      const { error: debtError } = await supabase
        .from("debts")
        .update({
          paid_amount: nextPaid,
          status: nextPaid >= total ? "settled" : "active",
        })
        .eq("id", debt.id)
        .eq("user_id", user.id);

      if (debtError) {
        return { status: "error", reason: "failed" };
      }

      debtSnapshot = {
        id: debt.id,
        paid,
        status: debt.status === "settled" ? "settled" : "active",
      };
    }
  }

  const { data, error } = await supabase
    .from("transactions")
    .update({
      category_id: category.id,
      type: parsed.data.type,
      amount: parsed.data.amount,
      description: parsed.data.description,
    })
    .eq("id", id.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    // Roll the debt back so a half-finished edit cannot desync the ledger.
    if (debtSnapshot) {
      await supabase
        .from("debts")
        .update({
          paid_amount: debtSnapshot.paid,
          status: debtSnapshot.status,
        })
        .eq("id", debtSnapshot.id)
        .eq("user_id", user.id);
    }

    return { status: "error", reason: "failed" };
  }

  revalidateTransactions();

  return { status: "saved" };
}

export async function deleteTransaction(
  id: unknown,
): Promise<DeleteTransactionResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsedId = idSchema.safeParse(id);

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

  const { data: existing } = await supabase
    .from("transactions")
    .select("id, amount, debt_id")
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .maybeSingle<TransactionRow>();

  if (!existing) {
    return { status: "error", reason: "failed" };
  }

  let debtSnapshot: DebtSnapshot | null = null;

  // Removing a debt payment gives the paid amount back to the debt.
  if (existing.debt_id) {
    const { data: debt } = await supabase
      .from("debts")
      .select("id, amount, paid_amount, status")
      .eq("id", existing.debt_id)
      .eq("user_id", user.id)
      .maybeSingle<DebtPaymentRow>();

    if (debt) {
      const total = Number(debt.amount) || 0;
      const paid = Number(debt.paid_amount) || 0;
      const previousAmount = Number(existing.amount) || 0;
      const nextPaid = Math.max(0, Math.min(total, paid - previousAmount));

      const { error: debtError } = await supabase
        .from("debts")
        .update({
          paid_amount: nextPaid,
          status: nextPaid >= total ? "settled" : "active",
        })
        .eq("id", debt.id)
        .eq("user_id", user.id);

      if (debtError) {
        return { status: "error", reason: "failed" };
      }

      debtSnapshot = {
        id: debt.id,
        paid,
        status: debt.status === "settled" ? "settled" : "active",
      };
    }
  }

  const { data, error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    // Put the payment back if the delete did not go through.
    if (debtSnapshot) {
      await supabase
        .from("debts")
        .update({
          paid_amount: debtSnapshot.paid,
          status: debtSnapshot.status,
        })
        .eq("id", debtSnapshot.id)
        .eq("user_id", user.id);
    }

    return { status: "error", reason: "failed" };
  }

  // Take back the XP the log earned so log/delete cannot be farmed for XP.
  await revertTransactionXp(parsedId.data);

  revalidateTransactions();

  return { status: "deleted" };
}
