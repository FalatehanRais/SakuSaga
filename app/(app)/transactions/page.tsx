import type { Metadata } from "next";
import { ArrowDownLeft, ArrowUpRight, Scale } from "lucide-react";

import { AddTransactionDialog } from "@/components/dashboard/add-transaction-dialog";
import { PageHeader } from "@/components/page-header";
import { TransactionBook } from "@/components/transactions/transaction-book";
import { TransactionDateFilter } from "@/components/transactions/transaction-date-filter";
import { getCategories } from "@/lib/data/categories";
import {
  getTotalsInRange,
  getTransactions,
} from "@/lib/data/transactions";
import { parseDateRange } from "@/lib/date-range";
import { formatCurrency, formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.transactionsTitle };
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const { locale, t } = await getI18n();
  const params = await searchParams;
  const range = parseDateRange(params.from, params.to);

  const [categories, transactions, totals] = await Promise.all([
    getCategories(),
    getTransactions({ limit: 500, range }),
    getTotalsInRange(range),
  ]);

  const stats = [
    {
      label: t.pages.transactionsIncomeTotal,
      value: totals.income,
      icon: ArrowDownLeft,
      color: "text-success",
    },
    {
      label: t.pages.transactionsExpenseTotal,
      value: totals.expense,
      icon: ArrowUpRight,
      color: "text-hp",
    },
    {
      label: t.pages.transactionsNet,
      value: totals.income - totals.expense,
      icon: Scale,
      color: "text-gold",
    },
  ];

  const periodLabel = range
    ? `${formatDate(range.from, locale)} – ${formatDate(range.to, locale)}`
    : t.pages.transactionsAllPeriod;

  return (
    <div className="space-y-5">
      <PageHeader
        meta={periodLabel}
        title={t.pages.transactionsTitle}
        description={t.pages.transactionsSubtitle}
        actions={
          transactions.length === 0 ? undefined : (
            <AddTransactionDialog
              categories={categories}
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
              <stat.icon className={`size-4 ${stat.color}`} aria-hidden />
            </div>
            <p className={`mt-2 font-number text-[1.4rem] font-bold ${stat.color}`}>
              {formatCurrency(stat.value, locale)}
            </p>
          </article>
        ))}
      </section>

      <TransactionDateFilter
        key={`${range?.from ?? "all"}:${range?.to ?? "all"}`}
        range={range}
        t={t}
      />

      <TransactionBook
        transactions={transactions}
        categories={categories}
        hasRange={Boolean(range)}
        t={t}
        locale={locale}
      />
    </div>
  );
}
