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

import { formatCurrency, formatCurrencyCompact } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { SpendingPoint } from "@/lib/types/finance";

export default function SpendingChartPlot({
  chartData,
  t,
  locale,
}: {
  chartData: Array<SpendingPoint & { label: string }>;
  t: Dictionary;
  locale: Locale;
}) {
  return (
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
          tickFormatter={(value: number) => formatCurrencyCompact(value, locale)}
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
  );
}
