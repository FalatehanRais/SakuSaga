"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isDateInput } from "@/lib/date-range";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export type GoalMutationResult =
  | { status: "saved" }
  | { status: "deleted" }
  | { status: "demo" }
  | { status: "error"; reason: "invalid" | "unauthorized" | "failed" };

export interface CreateGoalInput {
  name: unknown;
  target: unknown;
  deadline: unknown;
}

export interface UpdateGoalInput extends CreateGoalInput {
  id: unknown;
}

export interface ContributeGoalInput {
  goalId: unknown;
  amount: unknown;
}

const createGoalSchema = z.object({
  name: z.string().trim().min(2).max(60),
  target: z.coerce.number().positive().max(1_000_000_000_000),
  deadline: z.string().trim(),
});

const updateGoalSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(60),
  target: z.coerce.number().positive().max(1_000_000_000_000),
  deadline: z.string().trim(),
});

const contributeSchema = z.object({
  goalId: z.string().uuid(),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
});

function revalidateGoals() {
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}

export async function createGoal(
  input: CreateGoalInput,
): Promise<GoalMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = createGoalSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "error", reason: "invalid" };
  }

  const deadline = parsed.data.deadline;
  if (deadline && !isDateInput(deadline)) {
    return { status: "error", reason: "invalid" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", reason: "unauthorized" };
  }

  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    name: parsed.data.name,
    target_amount: parsed.data.target,
    deadline: deadline || null,
    icon: "shield",
    status: "active",
  });

  if (error) {
    return { status: "error", reason: "failed" };
  }

  revalidateGoals();

  return { status: "saved" };
}

export async function contributeToGoal(
  input: ContributeGoalInput,
): Promise<GoalMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = contributeSchema.safeParse(input);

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

  // RLS hides other users' goals; the explicit filter documents ownership.
  const { data: goal } = await supabase
    .from("goals")
    .select("id")
    .eq("id", parsed.data.goalId)
    .eq("user_id", user.id)
    .maybeSingle<{ id: string }>();

  if (!goal) {
    return { status: "error", reason: "invalid" };
  }

  const { error } = await supabase.from("goal_contributions").insert({
    user_id: user.id,
    goal_id: goal.id,
    amount: parsed.data.amount,
  });

  if (error) {
    return { status: "error", reason: "failed" };
  }

  revalidateGoals();

  return { status: "saved" };
}

export async function updateGoal(
  input: UpdateGoalInput,
): Promise<GoalMutationResult> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return { status: "demo" };
  }

  const parsed = updateGoalSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "error", reason: "invalid" };
  }

  const deadline = parsed.data.deadline;
  if (deadline && !isDateInput(deadline)) {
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
    .from("goals")
    .update({
      name: parsed.data.name,
      target_amount: parsed.data.target,
      deadline: deadline || null,
      // Progress is derived from contributions, so a lower target can finish it.
      status: "active",
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  revalidateGoals();

  return { status: "saved" };
}

export async function deleteGoal(id: unknown): Promise<GoalMutationResult> {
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
    .from("goals")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    return { status: "error", reason: "failed" };
  }

  revalidateGoals();

  return { status: "deleted" };
}
