import type { Metadata } from "next";
import Link from "next/link";

import { BossBattle } from "@/components/dashboard/boss-battle";
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown";
import { CompanionCard } from "@/components/dashboard/companion-card";
import { HeroStatus } from "@/components/dashboard/hero-status";
import { QuestList } from "@/components/dashboard/quest-list";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { StatCards } from "@/components/dashboard/stat-cards";
import { AddTransactionDialog } from "@/components/dashboard/add-transaction-dialog";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getBudgetOverview } from "@/lib/data/budgets";
import { getCategories } from "@/lib/data/categories";
import {
  getMonthlySummary,
  getSpendingSeries,
} from "@/lib/data/dashboard";
import { getViewer } from "@/lib/data/profile";
import { getQuests } from "@/lib/data/quests";
import { getTransactions } from "@/lib/data/transactions";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.dashboard };
}

export default async function DashboardPage() {
  const { locale, t } = await getI18n();
  const bossName = { id: t.dashboard.bossName, en: t.dashboard.bossName };
  const categoriesPromise = getCategories();
  const [
    { player, companion },
    categories,
    recentTransactions,
    summary,
    spendingSeries,
    budgetOverview,
    quests,
  ] = await Promise.all([
    getViewer(),
    categoriesPromise,
    getTransactions({ limit: 5 }),
    getMonthlySummary(),
    getSpendingSeries(14),
    getBudgetOverview({ categories: categoriesPromise, bossName }),
    getQuests(),
  ]);
  const topCategories = budgetOverview.items.slice(0, 5);
  const dailyQuests = quests.filter((quest) => quest.type === "daily");
  const now = new Date();
  const today = formatDate(now, locale, "EEEE, d MMMM yyyy");
  const greeting = t.dashboard.greeting.replace("{name}", player.name);
  const subtitle = t.dashboard.subtitle.replace(
    "{day}",
    String(now.getDate()),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        meta={today}
        title={greeting}
        description={subtitle}
        actions={
          <AddTransactionDialog categories={categories} t={t} locale={locale} />
        }
      />

      <HeroStatus player={player} t={t} locale={locale} />

      <StatCards summary={summary} t={t} locale={locale} />

      <div className="grid gap-5 xl:grid-cols-3">
        <SpendingChart
          data={spendingSeries}
          t={t}
          locale={locale}
          className="xl:col-span-2"
        />
        {budgetOverview.boss ? (
          <BossBattle boss={budgetOverview.boss} t={t} locale={locale} />
        ) : (
          <section>
            <div className="pixel-panel-dark flex h-full flex-col justify-center gap-2 p-5">
              <span className="banner banner-red text-[0.55rem]">
                {t.dashboard.bossTitle}
              </span>
              <h3 className="font-heading text-base text-foreground">
                {t.dashboard.bossNoBudget}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t.dashboard.bossNoBudgetDesc}
              </p>
              <Button
                asChild
                variant="secondary"
                size="sm"
                className="mt-1 w-fit"
              >
                <Link href="/budgets">{t.dashboard.bossCta}</Link>
              </Button>
            </div>
          </section>
        )}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-3">
        <QuestList
          quests={dailyQuests}
          t={t}
          locale={locale}
          className="xl:col-span-2"
        />
        <div className="space-y-5">
          <CompanionCard companion={companion} t={t} locale={locale} />
          <CategoryBreakdown
            items={topCategories}
            t={t}
            locale={locale}
          />
        </div>
      </div>

      <RecentTransactions
        transactions={recentTransactions}
        categories={categories}
        t={t}
        locale={locale}
      />
    </div>
  );
}
