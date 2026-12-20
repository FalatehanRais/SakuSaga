"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { toDateInput } from "@/lib/date-range";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type SaveBudgetResult =
  | { status: "saved" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

export type DeleteBudgetResult =
  | { status: "deleted" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

export interface SaveBudgetInput {
  categoryId: unknown;
  amount: unknown;
}

const budgetSchema = z.object({
  categoryId: z.string().uuid(),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
});

const idSchema = z.string().uuid();

export async function saveBudget(
  input: SaveBudgetInput,
): Promise<SaveBudgetResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = budgetSchema.safeParse(input);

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

  if (!category || category.type !== "expense") {
    return { status: "error", reason: "invalid" };
  }

  const now = new Date();
  const month = toDateInput(new Date(now.getFullYear(), now.getMonth(), 1));

  const { error } = await supabase.from("budgets").upsert(
    {
      user_id: user.id,
      category_id: category.id,
      month,
      amount: parsed.data.amount,
    },
    { onConflict: "user_id,category_id,month" },
  );

  if (error) {
    return { status: "error", reason: "failed" };
  }

  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { status: "saved" };
}

/** Remove this month's limit for one category; past transactions are untouched. */
export async function deleteBudget(
  categoryId: unknown,
): Promise<DeleteBudgetResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = idSchema.safeParse(categoryId);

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

  const now = new Date();
  const month = toDateInput(new Date(now.getFullYear(), now.getMonth(), 1));

  const { data, error } = await supabase
    .from("budgets")
    .delete()
    .eq("user_id", user.id)
    .eq("category_id", parsed.data)
    .eq("month", month)
    .select("category_id")
    .maybeSingle<{ category_id: string }>();

  if (error) {
    return { status: "error", reason: "failed" };
  }

  if (!data) {
    return { status: "error", reason: "invalid" };
  }

  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { status: "deleted" };
}
