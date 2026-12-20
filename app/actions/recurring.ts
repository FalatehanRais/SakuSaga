"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { awardTransactionXp } from "@/lib/data/xp";
import { isDateInput } from "@/lib/date-range";
import { nextRunDate, toRecurrenceFrequency } from "@/lib/recurring";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type RecurringMutationResult =
  | { status: "saved" }
  | { status: "deleted" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

export interface CreateRecurringInput {
  description: unknown;
  type: unknown;
  amount: unknown;
  categoryId: unknown;
  frequency: unknown;
  nextRunOn: unknown;
}

export interface UpdateRecurringInput extends CreateRecurringInput {
  id: unknown;
}

const recurringSchema = z.object({
  description: z.string().trim().min(1).max(120),
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
  categoryId: z.string().uuid(),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
  nextRunOn: z.string().trim(),
});

interface RuleRow {
  id: string;
  description: string;
  amount: number | string;
  type: string;
  frequency: string;
  next_run_on: string;
  is_active: boolean;
  category_id: string | null;
}

function revalidateRecurring() {
  revalidatePath("/recurring");
  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/budgets");
}

async function categoryMatchesType(
  categoryId: string,
  type: "income" | "expense",
): Promise<boolean> {
  const supabase = await createClient();
  const { data: category } = await supabase
    .from("categories")
    .select("id, type")
    .eq("id", categoryId)
    .maybeSingle<{ id: string; type: string }>();

  return Boolean(category && category.type === type);
}

export async function createRecurring(
  input: CreateRecurringInput,
): Promise<RecurringMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = recurringSchema.safeParse(input);

  if (!parsed.success || !isDateInput(parsed.data.nextRunOn)) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  if (!(await categoryMatchesType(parsed.data.categoryId, parsed.data.type))) {
    return { status: "error", reason: "invalid" };
  }

  const { error } = await supabase.from("recurring_rules").insert({
    user_id: user.id,
    description: parsed.data.description,
    type: parsed.data.type,
    amount: parsed.data.amount,
    category_id: parsed.data.categoryId,
    frequency: parsed.data.frequency,
    next_run_on: parsed.data.nextRunOn,
  });

  if (error) {
    return { status: "error", reason: "failed" };
  }

  revalidateRecurring();

  return { status: "saved" };
}

export async function updateRecurring(
  input: UpdateRecurringInput,
): Promise<RecurringMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = recurringSchema.safeParse(input);
  const id = z.string().uuid().safeParse(input.id);

  if (
    !parsed.success ||
    !id.success ||
    !isDateInput(parsed.data.nextRunOn)
  ) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  if (!(await categoryMatchesType(parsed.data.categoryId, parsed.data.type))) {
    return { status: "error", reason: "invalid" };
  }

  const { data, error } = await supabase
    .from("recurring_rules")
    .update({
      description: parsed.data.description,
      type: parsed.data.type,
      amount: parsed.data.amount,
      category_id: parsed.data.categoryId,
      frequency: parsed.data.frequency,
      next_run_on: parsed.data.nextRunOn,
    })
    .eq("id", id.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  revalidateRecurring();

  return { status: "saved" };
}

export async function deleteRecurring(
  id: unknown,
): Promise<RecurringMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsedId = z.string().uuid().safeParse(id);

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

  const { data, error } = await supabase
    .from("recurring_rules")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  revalidateRecurring();

  return { status: "deleted" };
}

/**
 * "Log now": write the real transaction, then push the due date forward. The
 * update is conditioned on the due date we read, so a double click cannot
 * create two entries — the loser rolls its transaction back.
 */
export async function runRecurring(
  id: unknown,
): Promise<RecurringMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsedId = z.string().uuid().safeParse(id);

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

  const { data: rule } = await supabase
    .from("recurring_rules")
    .select(
      "id, description, amount, type, frequency, next_run_on, is_active, category_id",
    )
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .maybeSingle<RuleRow>();

  if (!rule || !rule.is_active || !rule.category_id) {
    return { status: "error", reason: "invalid" };
  }

  const { data: category } = await supabase
    .from("categories")
    .select("id, type")
    .eq("id", rule.category_id)
    .maybeSingle<{ id: string; type: string }>();

  if (!category || category.type !== rule.type) {
    return { status: "error", reason: "invalid" };
  }

  const { data: transaction, error } = await supabase
    .from("transactions")
    .insert({
      user_id: user.id,
      category_id: category.id,
      type: rule.type,
      amount: Number(rule.amount),
      description: rule.description,
    })
    .select("id, occurred_on")
    .maybeSingle<{ id: string; occurred_on: string }>();

  if (error || !transaction) {
    return { status: "error", reason: "failed" };
  }

  const { data: advanced } = await supabase
    .from("recurring_rules")
    .update({
      next_run_on: nextRunDate(
        rule.next_run_on,
        toRecurrenceFrequency(rule.frequency),
      ),
    })
    .eq("id", rule.id)
    .eq("user_id", user.id)
    .eq("next_run_on", rule.next_run_on)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (!advanced) {
    await supabase
      .from("transactions")
      .delete()
      .eq("id", transaction.id)
      .eq("user_id", user.id);

    return { status: "error", reason: "failed" };
  }

  await awardTransactionXp(transaction.id, transaction.occurred_on);

  revalidateRecurring();

  return { status: "saved" };
}
