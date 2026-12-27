import type { Metadata } from "next";
import { CalendarDays, Coins, Plus, Wallet } from "lucide-react";

import { BudgetDialog } from "@/components/budgets/budget-dialog";
import { BudgetList } from "@/components/budgets/budget-list";
import { BossBattle } from "@/components/dashboard/boss-battle";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getBudgetOverview } from "@/lib/data/budgets";
import { getCategories } from "@/lib/data/categories";
import { formatCurrency } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.budgetsTitle };
}

export default async function BudgetsPage() {
  const { locale, t } = await getI18n();
  const categoriesPromise = getCategories();
  const [categories, overview] = await Promise.all([
    categoriesPromise,
    getBudgetOverview({
      categories: categoriesPromise,
      bossName: { id: t.dashboard.bossName, en: t.dashboard.bossName },
    }),
  ]);

  const expenseCategories = categories.filter(
    (category) => category.type === "expense",
  );
  const usedCategoryIds = overview.items.map((item) => item.categoryId);
  const daysLeft = overview.boss?.daysLeft ?? 0;
  const daily = Math.round(overview.remaining / Math.max(1, daysLeft));

  const stats = [
    {
      label: t.pages.budgetsTotal,
      value: overview.totalLimit,
      icon: Wallet,
    },
    {
      label: t.pages.budgetsRemaining,
      value: overview.remaining,
      icon: Coins,
    },
    {
      label: t.pages.budgetsDaily,
      value: daily,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        meta={t.common.thisMonth}
        title={t.pages.budgetsTitle}
        description={t.pages.budgetsSubtitle}
        actions={
          overview.items.length === 0 ? undefined : (
            <BudgetDialog
              key={usedCategoryIds.join(",")}
              categories={expenseCategories}
              usedCategoryIds={usedCategoryIds}
              t={t}
              locale={locale}
            />
          )
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <article key={stat.label} className="pixel-panel-dark p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.65rem] tracking-wider text-muted-foreground uppercase">
                {stat.label}
              </p>
              <stat.icon className="size-4 text-gold" aria-hidden />
            </div>
            <p className="mt-2 font-number text-[1.4rem] font-bold text-foreground">
              {formatCurrency(stat.value, locale)}
            </p>
            {stat.label === t.pages.budgetsRemaining ? (
              <p className="mt-1 text-[0.6rem] text-muted-foreground">
                {formatCurrency(overview.totalSpent, locale)}{" "}
                {t.pages.budgetsUsed}
              </p>
            ) : null}
          </article>
        ))}
      </section>

      {overview.boss ? (
        <BossBattle
          boss={overview.boss}
          t={t}
          locale={locale}
          ctaHref="/transactions"
          ctaLabel={t.pages.transactionsAdd}
          canClaim={
            overview.bossStatus === "defeated" && !overview.rewardClaimed
          }
          claimMonth={
            new Date().toISOString().slice(0, 7)
          }
        />
      ) : (
        <section>
          <div className="pixel-panel-dark flex flex-col items-start gap-2 p-5">
            <span className="banner banner-red text-[0.55rem]">
              {t.dashboard.bossTitle}
            </span>
            <h3 className="font-heading text-lg text-foreground">
              {t.dashboard.bossNoBudget}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t.dashboard.bossNoBudgetDesc}
            </p>
            <BudgetDialog
              categories={expenseCategories}
              usedCategoryIds={usedCategoryIds}
              t={t}
              locale={locale}
              trigger={
                <Button variant="secondary" size="sm" className="mt-1">
                  <Plus aria-hidden />
                  {t.pages.budgetsAdd}
                </Button>
              }
            />
          </div>
        </section>
      )}

      {overview.items.length > 0 ? (
        <BudgetList
          items={overview.items}
          categories={expenseCategories}
          t={t}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
