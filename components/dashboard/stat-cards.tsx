import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { formatCurrency, formatPercent } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { MonthlySummary } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

interface Stat {
  key: string;
  label: string;
  value: number;
  change: number;
  icon: LucideIcon;
  goodWhenUp: boolean;
}

export function StatCards({
  summary,
  t,
  locale,
}: {
  summary: MonthlySummary;
  t: Dictionary;
  locale: Locale;
}) {
  const stats: Stat[] = [
    {
      key: "balance",
      label: t.dashboard.statsBalance,
      value: summary.balance,
      change: summary.balanceChange,
      icon: Wallet,
      goodWhenUp: true,
    },
    {
      key: "income",
      label: t.dashboard.statsIncome,
      value: summary.income,
      change: summary.incomeChange,
      icon: ArrowDownLeft,
      goodWhenUp: true,
    },
    {
      key: "expense",
      label: t.dashboard.statsExpense,
      value: summary.expense,
      change: summary.expenseChange,
      icon: ArrowUpRight,
      goodWhenUp: false,
    },
    {
      key: "savings",
      label: t.dashboard.statsSavings,
      value: summary.savings,
      change: summary.savingsChange,
      icon: PiggyBank,
      goodWhenUp: true,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr]">
      {stats.map((stat) => {
        const isGood = stat.goodWhenUp ? stat.change >= 0 : stat.change < 0;
        const isUp = stat.change >= 0;
        return (
          <article key={stat.key} className="pixel-panel min-w-0 p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="grid size-9 place-items-center border-2 border-pixel-shadow bg-parchment-ink text-parchment shadow-pixel-sm">
                <stat.icon className="size-4" aria-hidden />
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 whitespace-nowrap border-2 border-parchment-ink/20 px-1.5 py-0.5 font-number text-[0.85rem] leading-none font-bold",
                  isGood
                    ? "bg-success/25 text-[#3f5f1d]"
                    : "bg-destructive/15 text-[#8a2f20]",
                )}
              >
                {isUp ? "▲" : "▼"} {formatPercent(Math.abs(stat.change), locale)}
              </span>
            </div>
            <p className="mt-3 text-[0.7rem] text-parchment-muted">
              {stat.label}
            </p>
            <p className="mt-1 font-number text-[1.4rem] leading-tight font-bold break-words text-parchment-ink sm:text-[1.6rem]">
              {formatCurrency(stat.value, locale)}
            </p>
            <p className="mt-1 text-[0.6rem] text-parchment-muted">
              {t.dashboard.vsLastMonth}
            </p>
          </article>
        );
      })}
    </section>
  );
}
