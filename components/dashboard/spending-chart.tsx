"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCurrency, formatCurrencyCompact, formatShortDate } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { SpendingPoint } from "@/lib/types/finance";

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
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 8, right: 0, bottom: 0, left: -12 }}
            >
              <CartesianGrid
                stroke="rgba(255, 235, 200, 0.08)"
                strokeDasharray="2 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{
                  fill: "#bda281",
                  fontSize: 13,
                  fontFamily: "var(--font-pixel-num)",
                }}
                tickLine={false}
                axisLine={{ stroke: "#16100c" }}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                yAxisId="expense"
                tick={{
                  fill: "#bda281",
                  fontSize: 14,
                  fontFamily: "var(--font-pixel-num)",
                }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) =>
                  formatCurrencyCompact(value, locale)
                }
                width={70}
              />
              <YAxis yAxisId="income" orientation="right" hide />
              <Tooltip
                cursor={{ fill: "rgba(227, 173, 69, 0.08)" }}
                contentStyle={{
                  background: "#2a1d16",
                  border: "3px solid #130d09",
                  borderRadius: 2,
                  boxShadow: "4px 4px 0 rgba(0,0,0,0.45)",
                  fontFamily: "var(--font-pixel-num)",
                  fontSize: 13,
                  color: "#f3e4c5",
                }}
                labelStyle={{ color: "#e3ad45", marginBottom: 6 }}
                formatter={(value, name) => [
                  formatCurrency(Number(value), locale),
                  name === "expense"
                    ? t.dashboard.chartExpense
                    : t.dashboard.chartIncome,
                ]}
              />
              <Bar
                yAxisId="expense"
                dataKey="expense"
                fill="#e3ad45"
                stroke="#130d09"
                strokeWidth={1}
                maxBarSize={18}
              />
              <Line
                yAxisId="income"
                type="monotone"
                dataKey="income"
                stroke="#4fb3ae"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3, fill: "#4fb3ae", stroke: "#130d09" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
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