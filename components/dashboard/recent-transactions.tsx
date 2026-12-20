import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { CategoryIcon } from "@/components/category-icon";
import { EmptyState } from "@/components/pixel/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatCurrency,
  formatDate,
  localized,
} from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Category, Transaction } from "@/lib/types/finance";

export function RecentTransactions({
  transactions,
  categories,
  t,
  locale,
  className,
}: {
  transactions: Transaction[];
  categories: Category[];
  t: Dictionary;
  locale: Locale;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="pixel-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-heading text-sm text-parchment-ink">
              {t.dashboard.recentTitle}
            </h3>
            <p className="mt-1 text-xs text-parchment-muted">
              {t.dashboard.recentSubtitle}
            </p>
          </div>
          <Link
            href="/transactions"
            className="inline-flex items-center gap-1 font-heading text-[0.6rem] text-parchment-muted uppercase transition-colors hover:text-parchment-ink"
          >
            {t.common.viewAll}
            <ArrowRight className="size-3" aria-hidden />
          </Link>
        </div>

        <div className="mt-3 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-parchment-ink/20 hover:bg-transparent">
                <TableHead className="font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  {t.pages.transactionsNote}
                </TableHead>
                <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase sm:table-cell">
                  {t.pages.transactionsDate}
                </TableHead>
                <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase md:table-cell">
                  {t.pages.transactionsCategory}
                </TableHead>
                <TableHead className="text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  {t.pages.transactionsAmount}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="whitespace-normal">
                    <EmptyState
                      icon="coin"
                      iconBordered={false}
                      title={t.pages.transactionsEmpty}
                      description={t.pages.transactionsEmptyHint}
                    />
                  </TableCell>
                </TableRow>
              ) : null}
              {transactions.map((transaction) => {
                const category = categories.find(
                  (item) => item.id === transaction.categoryId,
                );
                const isIncome = transaction.type === "income";

                return (
                  <TableRow
                    key={transaction.id}
                    className="border-parchment-ink/10 hover:bg-parchment-ink/5"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span
                          className="grid size-7 shrink-0 place-items-center border border-parchment-ink/30"
                          style={{
                            backgroundColor: `${category?.color ?? "#777"}22`,
                          }}
                        >
                          <CategoryIcon
                            name={category?.icon ?? "shopping"}
                            className="size-3.5"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-parchment-ink">
                            {localized(transaction.note, locale)}
                          </p>
                          <p className="text-[0.6rem] text-parchment-muted sm:hidden">
                            {formatDate(transaction.date, locale, "d MMM")}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-xs text-parchment-muted sm:table-cell">
                      {formatDate(transaction.date, locale, "d MMM yyyy")}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="inline-flex items-center gap-1.5 border border-parchment-ink/25 px-1.5 py-0.5 text-[0.6rem] text-parchment-muted">
                        <span
                          className="size-1.5"
                          style={{ backgroundColor: category?.color }}
                        />
                        {category
                          ? localized(category.name, locale)
                          : transaction.categoryId}
                      </span>
                    </TableCell>
                    <TableCell
                      className={`text-right font-number text-[0.95rem] leading-none font-bold ${
                        isIncome ? "text-[#3f6b2a]" : "text-[#a63a28]"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatCurrency(transaction.amount, locale)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
}
