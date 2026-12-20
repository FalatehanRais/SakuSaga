import { toDateInput } from "@/lib/date-range";
import { quests as demoQuests } from "@/lib/data/mock";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Quest } from "@/lib/types/finance";

interface QuestTemplateRow {
  id: string;
  title_id: string;
  title_en: string;
  description_id: string;
  description_en: string;
  type: "daily" | "weekly";
  target: number;
  reward_xp: number;
  reward_gold: number;
}

interface QuestInstanceRow {
  id: string;
  template_id: string;
  period_start: string;
  claimed_at: string | null;
}

interface ActivityRow {
  type: string;
  amount: number | string;
}

interface AmountRow {
  amount: number | string;
}

interface QuestMetrics {
  todayCount: number;
  todayExpense: number;
  weekCount: number;
  weekIncome: number;
  weekSaved: number;
  dailyAllowance: number;
}

const SAVINGS_RATE = 0.1;

/** Local Monday of the week containing `reference`, as YYYY-MM-DD. */
function startOfWeek(reference: Date): string {
  const date = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate(),
  );
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return toDateInput(date);
}

function periodFor(
  type: QuestTemplateRow["type"],
  today: string,
  weekStart: string,
): string {
  return type === "daily" ? today : weekStart;
}

function sumAmounts(rows: AmountRow[]): number {
  return rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
}

/**
 * Derived progress per template id. Only quests with a real signal in the
 * ledger are seeded (see migration 0005); anything unknown stays at 0.
 */
function questProgress(
  templateId: string,
  target: number,
  metrics: QuestMetrics,
): number {
  switch (templateId) {
    case "log_three":
      return Math.min(target, metrics.todayCount);
    case "under_daily_budget":
      return metrics.todayExpense > 0 &&
        metrics.dailyAllowance > 0 &&
        metrics.todayExpense <= metrics.dailyAllowance
        ? target
        : 0;
    case "log_ten":
      return Math.min(target, metrics.weekCount);
    case "save_ten_percent":
      return metrics.weekIncome > 0 &&
        metrics.weekSaved >= metrics.weekIncome * SAVINGS_RATE
        ? target
        : 0;
    default:
      return 0;
  }
}

/**
 * Quest instances for the current day/week, with progress computed from
 * transactions, budgets and goal contributions. Missing instances for the
 * current period are created on read, so no cron is needed yet.
 */
export async function getQuests(): Promise<Quest[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoQuests;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return demoQuests;
  }

  const now = new Date();
  const today = toDateInput(now);
  const weekStart = startOfWeek(now);
  const monthStart = toDateInput(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).getDate();

  const [
    templateResult,
    instanceResult,
    todayResult,
    weekResult,
    budgetResult,
    contributionResult,
  ] = await Promise.all([
    supabase
      .from("quest_templates")
      .select(
        "id, title_id, title_en, description_id, description_en, type, target, reward_xp, reward_gold",
      )
      .order("reward_xp"),
    supabase
      .from("user_quests")
      .select("id, template_id, period_start, claimed_at")
      .in("period_start", [today, weekStart]),
    supabase
      .from("transactions")
      .select("type, amount")
      .eq("occurred_on", today),
    supabase
      .from("transactions")
      .select("type, amount")
      .gte("occurred_on", weekStart)
      .lte("occurred_on", today),
    supabase.from("budgets").select("amount").eq("month", monthStart),
    supabase
      .from("goal_contributions")
      .select("amount")
      .gte("contributed_on", weekStart)
      .lte("contributed_on", today),
  ]);

  const templates = (templateResult.data ?? []) as QuestTemplateRow[];
  const instances = (instanceResult.data ?? []) as QuestInstanceRow[];
  const todayRows = (todayResult.data ?? []) as ActivityRow[];
  const weekRows = (weekResult.data ?? []) as ActivityRow[];

  const metrics: QuestMetrics = {
    todayCount: todayRows.length,
    todayExpense: sumAmounts(
      todayRows.filter((row) => row.type === "expense"),
    ),
    weekCount: weekRows.length,
    weekIncome: sumAmounts(weekRows.filter((row) => row.type === "income")),
    weekSaved: sumAmounts((contributionResult.data ?? []) as AmountRow[]),
    dailyAllowance:
      sumAmounts((budgetResult.data ?? []) as AmountRow[]) / daysInMonth,
  };

  // Create the current period instance for any template that lacks one.
  const known = new Set(
    instances.map((row) => `${row.template_id}:${row.period_start}`),
  );
  const missing = templates.flatMap((template) => {
    const start = periodFor(template.type, today, weekStart);
    if (known.has(`${template.id}:${start}`)) {
      return [];
    }

    const expires = new Date(`${start}T00:00:00`);
    expires.setDate(
      expires.getDate() + (template.type === "daily" ? 1 : 7),
    );

    return [
      {
        user_id: user.id,
        template_id: template.id,
        period_start: start,
        expires_on: toDateInput(expires),
      },
    ];
  });

  const questInstances =
    missing.length > 0
      ? instances.concat(
          (
            (await supabase
              .from("user_quests")
              .insert(missing)
              .select("id, template_id, period_start, claimed_at")).data ?? []
          ) as QuestInstanceRow[],
        )
      : instances;

  const instanceByKey = new Map(
    questInstances.map((row) => [
      `${row.template_id}:${row.period_start}`,
      row,
    ]),
  );

  return templates.flatMap((template) => {
    const instance = instanceByKey.get(
      `${template.id}:${periodFor(template.type, today, weekStart)}`,
    );

    if (!instance) {
      return [];
    }

    const quest: Quest = {
      id: instance.id,
      title: { id: template.title_id, en: template.title_en },
      description: {
        id: template.description_id,
        en: template.description_en,
      },
      type: template.type,
      current: questProgress(template.id, template.target, metrics),
      target: template.target,
      rewardXp: template.reward_xp,
      rewardGold: template.reward_gold,
      claimed: Boolean(instance.claimed_at),
    };

    return [quest];
  });
}
