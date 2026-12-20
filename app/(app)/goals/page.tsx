import type { Metadata } from "next";
import {
  Gift,
  Home,
  Laptop,
  Plane,
  ShieldCheck,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import { ContributeDialog } from "@/components/goals/contribute-dialog";
import { GoalActions } from "@/components/goals/goal-actions";
import { GoalDialog } from "@/components/goals/goal-dialog";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/pixel/empty-state";
import { getGoals } from "@/lib/data/goals";
import { formatCurrency, formatCurrencyCompact, formatDate, localized } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { Goal } from "@/lib/types/finance";

const goalIcons: Record<Goal["icon"], LucideIcon> = {
  shield: ShieldCheck,
  plane: Plane,
  laptop: Laptop,
  home: Home,
  gift: Gift,
};

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.goalsTitle };
}

export default async function GoalsPage() {
  const { locale, t } = await getI18n();
  const goals = await getGoals();

  const totalTarget = goals.reduce((sum, goal) => sum + goal.target, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.saved, 0);
  const overallPercent =
    totalTarget > 0
      ? Math.min(100, Math.round((totalSaved / totalTarget) * 100))
      : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        meta={t.pages.goalsProgress}
        title={t.pages.goalsTitle}
        description={t.pages.goalsSubtitle}
        actions={goals.length === 0 ? undefined : <GoalDialog t={t} />}
      />

      <section className="pixel-panel-dark p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr_1fr] sm:items-center">
          <div>
            <div className="flex items-center justify-between text-[0.65rem] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Target className="size-3.5 text-gold" aria-hidden />
                {t.pages.goalsProgress}
              </span>
              <span className="font-number text-[1.05rem] leading-none font-bold text-gold">{overallPercent}%</span>
            </div>
            <div className="xp-track mt-2 h-3">
              <div
                className="xp-fill"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-[0.65rem] text-muted-foreground">
              {formatCurrency(totalSaved, locale)} /{" "}
              {formatCurrency(totalTarget, locale)}
            </p>
          </div>

          <div className="border-l-0 border-border sm:border-l-2 sm:pl-4">
            <p className="text-[0.6rem] tracking-wider text-muted-foreground uppercase">
              {t.pages.goalsSaved}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 font-number text-[1.4rem] font-bold text-success">
              <TrendingUp className="size-4" aria-hidden />
              {formatCurrency(totalSaved, locale)}
            </p>
          </div>

          <div className="border-l-0 border-border sm:border-l-2 sm:pl-4">
            <p className="text-[0.6rem] tracking-wider text-muted-foreground uppercase">
              {t.pages.goalsDone}
            </p>
            <p className="mt-1 font-number text-[1.4rem] font-bold text-foreground">
              {goals.filter((goal) => goal.status === "done").length} /{" "}
              {goals.length}
            </p>
          </div>
        </div>
      </section>

      {goals.length === 0 ? (
        <section className="pixel-panel p-5">
          <EmptyState
            icon="chest"
            title={t.pages.goalsTitle}
            description={t.pages.goalsEmpty}
            action={<GoalDialog t={t} />}
          />
        </section>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => {
            const Icon = goalIcons[goal.icon];
            const percent =
              goal.target > 0
                ? Math.min(100, Math.round((goal.saved / goal.target) * 100))
                : 0;
            const remaining = Math.max(0, goal.target - goal.saved);
            const done = goal.status === "done" || percent >= 100;

            return (
              <article key={goal.id} className="pixel-panel p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-10 place-items-center border-2 border-pixel-shadow bg-parchment-ink text-parchment shadow-pixel-sm">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="flex items-center gap-1">
                    <span
                      className={`border px-1.5 py-0.5 font-heading text-[0.5rem] uppercase ${
                        done
                          ? "border-[#4f6b2a]/40 bg-success/20 text-[#3f5f1d]"
                          : "border-parchment-ink/30 bg-parchment-ink/5 text-parchment-muted"
                      }`}
                    >
                      {done ? t.pages.goalsDone : t.pages.goalsActive}
                    </span>
                    <GoalActions goal={goal} t={t} />
                  </div>
                </div>

                <h3 className="mt-3 font-heading text-base text-parchment-ink">
                  {localized(goal.name, locale)}
                </h3>
                <p className="mt-1 text-[0.65rem] text-parchment-muted">
                  {t.pages.goalsDeadline}:{" "}
                  {goal.deadline
                    ? formatDate(goal.deadline, locale, "d MMM yyyy")
                    : t.pages.goalsNoDeadline}
                </p>

                <div className="mt-4 flex items-center justify-between text-[0.7rem]">
                  <span className="text-parchment-muted">
                    {t.pages.goalsSaved}
                  </span>
                  <span className="font-number text-[1.1rem] leading-none font-bold text-parchment-ink">
                    {formatCurrencyCompact(goal.saved, locale)} /{" "}
                    {formatCurrencyCompact(goal.target, locale)}
                  </span>
                </div>
                <div className="mt-1.5 h-3 border-2 border-parchment-ink/30 bg-parchment-ink/10">
                  <div
                    className="h-full"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: done ? "#7a9a3b" : "#e3ad45",
                    }}
                  />
                </div>

                <div className="mt-2 flex items-baseline justify-between text-[0.7rem]">
                  <span className="text-parchment-muted">
                    {t.pages.goalsRemaining}:{" "}
                    <span className="font-number text-[1.1rem] leading-none font-bold text-parchment-ink">
                      {formatCurrencyCompact(remaining, locale)}
                    </span>
                  </span>
                  <span className="font-number text-[1.1rem] leading-none font-bold text-parchment-ink">
                    {percent}%
                  </span>
                </div>

                <ContributeDialog goal={goal} t={t} locale={locale} />
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
