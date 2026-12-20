"use client";

import { Link2, RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { AddTransactionDialog } from "@/components/dashboard/add-transaction-dialog";
import { CategoryIcon } from "@/components/category-icon";
import { EmptyState } from "@/components/pixel/empty-state";
import { TransactionRowActions } from "@/components/transactions/transaction-row-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatCurrency,
  formatDate,
  localized,
} from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Category, Transaction } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

type Filter = "all" | "income" | "expense";

export function TransactionBook({
  transactions,
  categories,
  hasRange = false,
  t,
  locale,
}: {
  transactions: Transaction[];
  categories: Category[];
  hasRange?: boolean;
  t: Dictionary;
  locale: Locale;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesFilter =
        filter === "all" || transaction.type === filter;
      const note = localized(transaction.note, locale).toLowerCase();
      const matchesQuery =
        !query.trim() || note.includes(query.trim().toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [transactions, filter, query, locale]);

  const filters: Array<[Filter, string]> = [
    ["all", t.pages.transactionsFilterAll],
    ["income", t.pages.transactionsFilterIncome],
    ["expense", t.pages.transactionsFilterExpense],
  ];

  return (
    <div className="pixel-panel p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-parchment-muted"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.pages.transactionsSearch}
            aria-label={t.pages.transactionsSearch}
            className="h-9 border-parchment-ink/40 bg-parchment/60 pl-8 text-xs text-parchment-ink placeholder:text-parchment-muted/70"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {filters.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "border-2 border-parchment-ink/40 px-2.5 py-1.5 font-heading text-[0.55rem] tracking-wider uppercase transition-colors",
                filter === value
                  ? "border-pixel-shadow bg-parchment-ink text-parchment"
                  : "bg-parchment-ink/5 text-parchment-muted hover:bg-parchment-ink/10",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-parchment-ink/20 hover:bg-transparent">
              <TableHead className="font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                {t.pages.transactionsDate}
              </TableHead>
              <TableHead className="font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                {t.pages.transactionsNote}
              </TableHead>
              <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase sm:table-cell">
                {t.pages.transactionsCategory}
              </TableHead>
              <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase md:table-cell">
                {t.pages.transactionsType}
              </TableHead>
              <TableHead className="text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                {t.pages.transactionsAmount}
              </TableHead>
              <TableHead className="w-0 text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                <span className="sr-only">{t.pages.transactionsActions}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="whitespace-normal">
                  {transactions.length === 0 ? (
                    <EmptyState
                      icon="coin"
                      iconBordered={false}
                      title={
                        hasRange
                          ? t.pages.transactionsEmptyPeriod
                          : t.pages.transactionsEmpty
                      }
                      description={
                        hasRange
                          ? t.pages.transactionsEmptyPeriodHint
                          : t.pages.transactionsEmptyHint
                      }
                      action={
                        <AddTransactionDialog
                          categories={categories}
                          t={t}
                          locale={locale}
                        />
                      }
                    />
                  ) : (
                    <EmptyState
                      icon="coin"
                      iconBordered={false}
                      title={t.pages.transactionsNoMatch}
                      action={
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setQuery("");
                            setFilter("all");
                          }}
                        >
                          <RotateCcw aria-hidden />
                          {t.pages.transactionsResetFilter}
                        </Button>
                      }
                    />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((transaction) => {
                const category = categories.find(
                  (item) => item.id === transaction.categoryId,
                );
                const isIncome = transaction.type === "income";

                return (
                  <TableRow
                    key={transaction.id}
                    className="border-parchment-ink/10 hover:bg-parchment-ink/5"
                  >
                    <TableCell className="whitespace-nowrap text-xs text-parchment-muted">
                      {formatDate(transaction.date, locale, "d MMM yyyy")}
                    </TableCell>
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
                        <span className="text-xs font-semibold text-parchment-ink">
                          {localized(transaction.note, locale)}
                        </span>
                        {transaction.debtId ? (
                          <span
                            className="inline-flex shrink-0 items-center gap-0.5 border border-parchment-ink/25 px-1 py-0.5 text-[0.5rem] text-parchment-muted"
                            title={t.pages.transactionsDebtLinked}
                          >
                            <Link2 className="size-2.5" aria-hidden />
                            <span className="sr-only">
                              {t.pages.transactionsDebtLinked}
                            </span>
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1.5 border border-parchment-ink/25 px-1.5 py-0.5 text-[0.6rem] text-parchment-muted">
                        <span
                          className="size-1.5"
                          style={{ backgroundColor: category?.color }}
                        />
                        {category ? localized(category.name, locale) : "—"}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span
                        className={cn(
                          "border px-1.5 py-0.5 font-heading text-[0.5rem] uppercase",
                          isIncome
                            ? "border-[#4f6b2a]/40 bg-success/20 text-[#3f5f1d]"
                            : "border-[#a63a28]/30 bg-destructive/10 text-[#a63a28]",
                        )}
                      >
                        {isIncome ? t.common.income : t.common.expense}
                      </span>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "whitespace-nowrap text-right font-number text-[0.95rem] leading-none font-bold",
                        isIncome ? "text-[#3f6b2a]" : "text-[#a63a28]",
                      )}
                    >
                      {isIncome ? "+" : "−"}
                      {formatCurrency(transaction.amount, locale)}
                    </TableCell>
                    <TableCell className="w-0 text-right">
                      <TransactionRowActions
                        transaction={transaction}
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

      <p className="mt-3 text-right text-[0.6rem] text-parchment-muted">
        {filtered.length} / {transactions.length}
      </p>
    </div>
  );
}
