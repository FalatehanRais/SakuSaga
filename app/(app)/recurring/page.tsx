import type { Metadata } from "next";
import { ArrowUpRight, CalendarClock, Repeat, type LucideIcon } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { RecurringDialog } from "@/components/recurring/recurring-dialog";
import { RecurringRowActions } from "@/components/recurring/recurring-row-actions";
import { EmptyState } from "@/components/pixel/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCategories } from "@/lib/data/categories";
import { getRecurringRules } from "@/lib/data/recurring";
import { formatCurrency, formatDate, localized } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.recurringTitle };
}

export default async function RecurringPage() {
  const { locale, t } = await getI18n();
  const categoriesPromise = getCategories();
  const [categories, rules] = await Promise.all([
    categoriesPromise,
    getRecurringRules(categoriesPromise),
  ]);
  const active = rules.filter((rule) => rule.active);

  const monthlyFactor = { daily: 30, weekly: 52 / 12, monthly: 1, yearly: 1 / 12 } as const;
  const monthlyOut = Math.round(
    active
      .filter((rule) => rule.type === "expense")
      .reduce((sum, rule) => sum + rule.amount * monthlyFactor[rule.frequency], 0),
  );
  const nextDue = [...active].sort((a, b) =>
    a.nextRunOn.localeCompare(b.nextRunOn),
  )[0];

  const today = new Date().toISOString().slice(0, 10);
  const daysUntil = (date: string) =>
    Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);

  const stats: Array<{
    label: string;
    value: string;
    sub?: string;
    icon: LucideIcon;
    color: string;
  }> = [
    {
      label: t.pages.recurringActive,
      value: String(active.length),
      icon: Repeat,
      color: "text-foreground",
    },
    {
      label: t.pages.recurringMonthlyOut,
      value: formatCurrency(monthlyOut, locale),
      icon: ArrowUpRight,
      color: "text-hp",
    },
    {
      label: t.pages.recurringNextDue,
      value: nextDue
        ? formatDate(nextDue.nextRunOn, locale, "d MMM yyyy")
        : "—",
      sub: nextDue?.description,
      icon: CalendarClock,
      color:
        nextDue && daysUntil(nextDue.nextRunOn) < 0
          ? "text-hp"
          : "text-foreground",
    },
  ];

  const frequencyLabels = {
    daily: t.pages.recurringFrequencyDaily,
    weekly: t.pages.recurringFrequencyWeekly,
    monthly: t.pages.recurringFrequencyMonthly,
    yearly: t.pages.recurringFrequencyYearly,
  } as const;

  return (
    <div className="space-y-5">
      <PageHeader
        meta={`${active.length} ${t.pages.recurringActive}`}
        title={t.pages.recurringTitle}
        description={t.pages.recurringSubtitle}
        actions={
          rules.length === 0 ? undefined : (
            <RecurringDialog categories={categories} t={t} locale={locale} />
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
            <p
              className={`mt-2 font-number text-[1.4rem] leading-none font-bold ${stat.color}`}
            >
              {stat.value}
            </p>
            {stat.sub ? (
              <p className="mt-1 truncate text-[0.6rem] text-muted-foreground">
                {stat.sub}
              </p>
            ) : null}
          </article>
        ))}
      </section>

      <div className="pixel-panel p-4 sm:p-5">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-parchment-ink/20 hover:bg-transparent">
                <TableHead className="font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  {t.pages.recurringDescription}
                </TableHead>
                <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase sm:table-cell">
                  {t.pages.recurringFrequency}
                </TableHead>
                <TableHead className="text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  {t.pages.recurringAmount}
                </TableHead>
                <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase md:table-cell">
                  {t.pages.recurringNextRun}
                </TableHead>
                <TableHead className="w-0 text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  <span className="sr-only">{t.pages.recurringActions}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="whitespace-normal">
                    <EmptyState
                      icon="coin"
                      iconBordered={false}
                      title={t.pages.recurringTitle}
                      description={t.pages.recurringEmpty}
                      action={
                        <RecurringDialog
                          categories={categories}
                          t={t}
                          locale={locale}
                        />
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                rules.map((rule) => {
                  const isIncome = rule.type === "income";
                  const nextRun = formatDate(
                    rule.nextRunOn,
                    locale,
                    "d MMM yyyy",
                  );
                  const daysLeft = daysUntil(rule.nextRunOn);
                  const overdue = rule.active && daysLeft < 0;
                  const dueSoon = rule.active && daysLeft >= 0 && daysLeft <= 3;
                  const dueBadge = overdue
                    ? t.pages.recurringOverdue
                    : dueSoon
                      ? t.pages.recurringDueSoon
                      : null;

                  return (
                    <TableRow
                      key={rule.id}
                      className={cn(
                        "border-parchment-ink/10 hover:bg-parchment-ink/5",
                        !rule.active && "opacity-60",
                      )}
                    >
                      <TableCell>
                        <p className="text-xs font-semibold text-parchment-ink">
                          {rule.description}
                        </p>
                        <p className="mt-0.5 text-[0.6rem] text-parchment-muted">
                          {rule.category
                            ? localized(rule.category.name, locale)
                            : t.pages.recurringNoCategory}
                        </p>
                        {!rule.active ? (
                          <span className="mt-1 inline-flex border border-parchment-ink/30 bg-parchment-ink/5 px-1.5 py-0.5 font-heading text-[0.5rem] text-parchment-muted uppercase">
                            {t.pages.recurringInactive}
                          </span>
                        ) : null}
                        <p
                          className={cn(
                            "mt-1 text-[0.55rem] sm:hidden",
                            overdue
                              ? "font-bold text-[#a63a28]"
                              : "text-parchment-muted",
                          )}
                        >
                          {frequencyLabels[rule.frequency]} · {nextRun}
                          {dueBadge ? ` · ${dueBadge}` : null}
                        </p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="inline-flex border border-parchment-ink/30 bg-parchment-ink/5 px-1.5 py-0.5 font-heading text-[0.5rem] text-parchment-muted uppercase">
                          {frequencyLabels[rule.frequency]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <p
                          className={cn(
                            "font-number text-[0.95rem] leading-none font-bold",
                            isIncome ? "text-[#3f6b2a]" : "text-[#a63a28]",
                          )}
                        >
                          {isIncome ? "+" : "−"}
                          {formatCurrency(rule.amount, locale)}
                        </p>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span
                          className={cn(
                            "block text-xs",
                            overdue
                              ? "font-bold text-[#a63a28]"
                              : dueSoon
                                ? "font-bold text-[#8a5a12]"
                                : "text-parchment-muted",
                          )}
                        >
                          {nextRun}
                        </span>
                        {dueBadge ? (
                          <span
                            className={cn(
                              "mt-1 inline-flex border px-1.5 py-0.5 font-heading text-[0.5rem] uppercase",
                              overdue
                                ? "border-[#a63a28]/40 bg-destructive/15 text-[#a63a28]"
                                : "border-[#8a5a12]/40 bg-gold/20 text-[#8a5a12]",
                            )}
                          >
                            {dueBadge}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="w-0 text-right">
                        <RecurringRowActions
                          rule={rule}
                          categories={categories}
                          t={t}
                          locale={locale}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
