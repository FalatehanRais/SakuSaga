"use client";

import dynamic from "next/dynamic";

import {
  formatCurrency,
  formatShortDate,
} from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { SpendingPoint } from "@/lib/types/finance";

// Recharts is the heaviest client chunk on the dashboard; load it after the
// panel shell so the page hydrates faster.
const SpendingChartPlot = dynamic(() => import("./spending-chart-plot"), {
  ssr: false,
  loading: () => <div className="mt-4 h-[250px] w-full" aria-hidden />,
});

export function SpendingChart({
  data,
  t,
  locale,
  className,
}: {
  data: SpendingPoint[];
  t: Dictionary;
  locale: Locale;
  className?: string;
}) {
  const chartData = data.map((point) => ({
    ...point,
    label: formatShortDate(point.date, locale),
  }));

  return (
    <section className={className}>
      <div className="pixel-panel-dark h-full p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-sm text-foreground">
              {t.dashboard.chartTitle}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {t.dashboard.chartSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[0.6rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 border border-pixel-shadow bg-gold" />
              {t.dashboard.chartExpense}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 border border-pixel-shadow bg-xp" />
              {t.dashboard.chartIncome}
            </span>
          </div>
        </div>

        <div className="mt-4 h-[250px] w-full">
          <SpendingChartPlot chartData={chartData} t={t} locale={locale} />
        </div>

        {/* Screen reader accessible data table */}
        <table className="sr-only" aria-label={t.dashboard.chartTitle}>
          <thead>
            <tr>
              <th scope="col">{t.dashboard.chartSubtitle}</th>
              <th scope="col">{t.dashboard.chartExpense}</th>
              <th scope="col">{t.dashboard.chartIncome}</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((point) => (
              <tr key={point.date}>
                <th scope="row">{point.label}</th>
                <td>{formatCurrency(point.expense, locale)}</td>
                <td>{formatCurrency(point.income, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
