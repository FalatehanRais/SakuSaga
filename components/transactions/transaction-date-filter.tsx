"use client";

import { CalendarDays } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  isDateInput,
  isSameRange,
  lastDaysRange,
  lastMonthRange,
  monthRange,
  yearRange,
  type DateRange,
} from "@/lib/date-range";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function TransactionDateFilter({
  range,
  t,
}: {
  range: DateRange | null;
  t: Dictionary;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [from, setFrom] = useState(range?.from ?? "");
  const [to, setTo] = useState(range?.to ?? "");

  const presets: Array<{ label: string; range: DateRange | null }> = [
    { label: t.pages.transactionsPeriodAll, range: null },
    { label: t.pages.transactionsPeriodThisMonth, range: monthRange() },
    { label: t.pages.transactionsPeriodLastMonth, range: lastMonthRange() },
    { label: t.pages.transactionsPeriodLast30, range: lastDaysRange(30) },
    { label: t.pages.transactionsPeriodThisYear, range: yearRange() },
  ];

  function applyRange(next: DateRange | null) {
    const search = new URLSearchParams();
    if (next) {
      search.set("from", next.from);
      search.set("to", next.to);
    }
    const query = search.toString();
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname);
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isDateInput(from) || !isDateInput(to) || from > to) {
      toast.error(t.pages.transactionsPeriodInvalid);
      return;
    }
    applyRange({ from, to });
  }

  return (
    <section className="pixel-panel p-4 sm:p-5" aria-label={t.pages.transactionsPeriod}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-heading text-[0.55rem] tracking-wider text-parchment-muted uppercase">
            <CalendarDays className="size-3.5" aria-hidden />
            {t.pages.transactionsPeriod}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {presets.map((preset) => {
              const active = isSameRange(range, preset.range);
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyRange(preset.range)}
                  disabled={isPending}
                  aria-pressed={active}
                  className={cn(
                    "border-2 border-parchment-ink/40 px-2.5 py-1.5 font-heading text-[0.55rem] tracking-wider uppercase transition-colors disabled:opacity-60",
                    active
                      ? "border-pixel-shadow bg-parchment-ink text-parchment"
                      : "bg-parchment-ink/5 text-parchment-muted hover:bg-parchment-ink/10",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-end gap-2"
        >
          <div className="grid gap-1">
            <Label
              htmlFor="transaction-from"
              className="font-heading text-[0.5rem] tracking-wider text-parchment-muted uppercase"
            >
              {t.pages.transactionsPeriodFrom}
            </Label>
            <Input
              id="transaction-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => setFrom(event.target.value)}
              className="h-8 w-36 border-parchment-ink/40 bg-parchment/60 text-xs text-parchment-ink"
            />
          </div>
          <div className="grid gap-1">
            <Label
              htmlFor="transaction-to"
              className="font-heading text-[0.5rem] tracking-wider text-parchment-muted uppercase"
            >
              {t.pages.transactionsPeriodTo}
            </Label>
            <Input
              id="transaction-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
              className="h-8 w-36 border-parchment-ink/40 bg-parchment/60 text-xs text-parchment-ink"
            />
          </div>
          <Button type="submit" size="sm" disabled={isPending}>
            {t.pages.transactionsPeriodApply}
          </Button>
          {range ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => applyRange(null)}
            >
              {t.pages.transactionsPeriodReset}
            </Button>
          ) : null}
        </form>
      </div>
    </section>
  );
}
