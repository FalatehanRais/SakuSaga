import type { Metadata } from "next";
import { ArrowDownLeft, ArrowUpRight, Scale } from "lucide-react";

import { DebtDialog } from "@/components/debts/debt-dialog";
import { DebtRowActions } from "@/components/debts/debt-row-actions";
import { PayDebtDialog } from "@/components/debts/pay-debt-dialog";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/pixel/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDebts } from "@/lib/data/debts";
import { formatCurrency, formatDate, localized } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.debtsTitle };
}

export default async function DebtsPage() {
  const { locale, t } = await getI18n();
  const debts = await getDebts();

  const active = debts.filter((debt) => debt.status === "active");
  const payable = active
    .filter((debt) => debt.direction === "payable")
    .reduce((sum, debt) => sum + (debt.amount - debt.paid), 0);
  const receivable = active
    .filter((debt) => debt.direction === "receivable")
    .reduce((sum, debt) => sum + (debt.amount - debt.paid), 0);

  const stats = [
    {
      label: t.pages.debtsPayable,
      value: payable,
      icon: ArrowUpRight,
      color: "text-hp",
      sign: "−",
    },
    {
      label: t.pages.debtsReceivable,
      value: receivable,
      icon: ArrowDownLeft,
      color: "text-success",
      sign: "+",
    },
    {
      label: t.pages.debtsNet,
      value: receivable - payable,
      icon: Scale,
      color: "text-gold",
      sign: "",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        meta={`${active.length} ${t.pages.debtsActive}`}
        title={t.pages.debtsTitle}
        description={t.pages.debtsSubtitle}
        actions={debts.length === 0 ? undefined : <DebtDialog t={t} />}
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
              {stat.sign}
              {formatCurrency(Math.abs(stat.value), locale)}
            </p>
          </article>
        ))}
      </section>

      <div className="pixel-panel p-4 sm:p-5">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-parchment-ink/20 hover:bg-transparent">
                <TableHead className="font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  {t.pages.debtsCounterparty}
                </TableHead>
                <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase sm:table-cell">
                  {t.pages.debtsDirection}
                </TableHead>
                <TableHead className="text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  {t.pages.debtsRemaining}
                </TableHead>
                <TableHead className="hidden font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase md:table-cell">
                  {t.pages.debtsDue}
                </TableHead>
                <TableHead className="hidden text-center font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase sm:table-cell">
                  {t.pages.debtsStatus}
                </TableHead>
                <TableHead className="w-0 text-right font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
                  <span className="sr-only">{t.pages.debtsActions}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {debts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="whitespace-normal">
                    <EmptyState
                      icon="chest"
                      title={t.pages.debtsTitle}
                      description={t.pages.debtsEmpty}
                      action={<DebtDialog t={t} />}
                    />
                  </TableCell>
                </TableRow>
              ) : (
                debts.map((debt) => {
                  const remaining = Math.max(0, debt.amount - debt.paid);
                  const percent =
                    debt.amount > 0
                      ? Math.round((debt.paid / debt.amount) * 100)
                      : 0;
                  const isPayable = debt.direction === "payable";
                  const settled = debt.status === "settled";
                  const due = debt.dueDate
                    ? formatDate(debt.dueDate, locale, "d MMM yyyy")
                    : t.pages.debtsNoDue;

                  return (
                    <TableRow
                      key={debt.id}
                      className="border-parchment-ink/10 hover:bg-parchment-ink/5"
                    >
                      <TableCell>
                        <p className="text-xs font-semibold text-parchment-ink">
                          {debt.counterparty}
                        </p>
                        <p className="mt-0.5 text-[0.6rem] text-parchment-muted">
                          {localized(debt.note, locale)}
                        </p>
                        <p className="mt-1 text-[0.55rem] text-parchment-muted sm:hidden">
                          {due} ·{" "}
                          {settled ? t.pages.debtsSettled : t.pages.debtsActive}
                        </p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 border px-1.5 py-0.5 font-heading text-[0.5rem] uppercase",
                            isPayable
                              ? "border-[#a63a28]/30 bg-destructive/10 text-[#a63a28]"
                              : "border-[#4f6b2a]/40 bg-success/20 text-[#3f5f1d]",
                          )}
                        >
                          {isPayable ? (
                            <ArrowUpRight className="size-2.5" aria-hidden />
                          ) : (
                            <ArrowDownLeft className="size-2.5" aria-hidden />
                          )}
                          {isPayable ? t.pages.debtsOwe : t.pages.debtsOwed}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <p
                          className={cn(
                            "font-number text-[0.95rem] leading-none font-bold",
                            settled
                              ? "text-parchment-muted line-through"
                              : isPayable
                                ? "text-[#a63a28]"
                                : "text-[#3f6b2a]",
                          )}
                        >
                          {formatCurrency(remaining, locale)}
                        </p>
                        <div className="mt-1 flex items-center justify-end gap-1.5">
                          <div className="h-1.5 w-16 border border-parchment-ink/30 bg-parchment-ink/10">
                            <div
                              className="h-full bg-parchment-ink/50"
                              style={{ width: `${Math.min(100, percent)}%` }}
                            />
                          </div>
                          <span className="font-number text-[0.85rem] leading-none font-bold text-parchment-muted">
                            {percent}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-xs text-parchment-muted md:table-cell">
                        {due}
                      </TableCell>
                      <TableCell className="hidden text-center sm:table-cell">
                        <span
                          className={cn(
                            "border px-1.5 py-0.5 font-heading text-[0.5rem] uppercase",
                            settled
                              ? "border-[#4f6b2a]/40 bg-success/20 text-[#3f5f1d]"
                              : "border-parchment-ink/30 bg-parchment-ink/5 text-parchment-muted",
                          )}
                        >
                          {settled ? t.pages.debtsSettled : t.pages.debtsActive}
                        </span>
                      </TableCell>
                      <TableCell className="w-0 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {settled ? null : (
                            <PayDebtDialog
                              debt={debt}
                              t={t}
                              locale={locale}
                            />
                          )}
                          <DebtRowActions debt={debt} t={t} />
                        </div>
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
