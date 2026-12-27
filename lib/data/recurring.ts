import { recurringRules as demoRules } from "@/lib/data/mock";
import { toRecurrenceFrequency } from "@/lib/recurring";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import type {
  Category,
  RecurringRule,
  TransactionType,
} from "@/lib/types/finance";

interface RecurringRuleRow {
  id: string;
  description: string;
  amount: number | string;
  type: string;
  frequency: string;
  next_run_on: string;
  is_active: boolean;
  category_id: string | null;
}

/**
 * Recurring rules for the signed-in user, joined with categories. Ordering by
 * next due date puts the bill that needs attention first.
 */
export async function getRecurringRules(
  categories: Category[] | Promise<Category[]>,
): Promise<RecurringRule[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    await categories;
    return demoRules;
  }

  const user = await getAuthUser();

  if (!user) {
    await categories;
    return demoRules;
  }

  const supabase = await createClient();
  const [resolvedCategories, { data }] = await Promise.all([
    categories,
    supabase
      .from("recurring_rules")
      .select(
        "id, description, amount, type, frequency, next_run_on, is_active, category_id",
      )
      .eq("user_id", user.id)
      .order("next_run_on"),
  ]);

  return ((data ?? []) as RecurringRuleRow[]).map((row) => ({
    id: row.id,
    description: row.description,
    amount: Number(row.amount) || 0,
    type: (row.type === "income" ? "income" : "expense") as TransactionType,
    frequency: toRecurrenceFrequency(row.frequency),
    nextRunOn: row.next_run_on,
    active: row.is_active,
    category:
      resolvedCategories.find((category) => category.id === row.category_id) ??
      null,
  }));
}
