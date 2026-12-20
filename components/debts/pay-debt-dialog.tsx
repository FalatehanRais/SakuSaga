"use client";

import { Coins } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { payDebt } from "@/app/actions/debts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Debt } from "@/lib/types/finance";

export function PayDebtDialog({
  debt,
  t,
  locale,
}: {
  debt: Debt;
  t: Dictionary;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const remaining = Math.max(0, debt.amount - debt.paid);
  const isPayable = debt.direction === "payable";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await payDebt({
        id: debt.id,
        amount: String(formData.get("amount") ?? ""),
        description: `${t.pages.debtsPaymentNote} — ${debt.counterparty}`,
      });

      if (result.status === "saved") {
        form.reset();
        setOpen(false);
        toast.success(t.common.saved);
        return;
      }

      if (result.status === "demo") {
        form.reset();
        setOpen(false);
        toast.success(t.common.demoSaved, {
          description: t.dashboard.demoNotice,
        });
        return;
      }

      toast.error(t.common.saveFailed);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="whitespace-nowrap">
          <Coins aria-hidden />
          {isPayable ? t.pages.debtsPay : t.pages.debtsReceive}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isPayable ? t.pages.debtsPay : t.pages.debtsReceive} —{" "}
            {debt.counterparty}
          </DialogTitle>
          <DialogDescription>
            {isPayable ? t.pages.debtsPayDesc : t.pages.debtsReceiveDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="debt-payment-amount">
              {t.pages.debtsPayAmount}
            </Label>
            <Input
              id="debt-payment-amount"
              name="amount"
              type="number"
              min={1}
              max={remaining}
              step={1}
              defaultValue={remaining}
              required
            />
            <p className="text-[0.65rem] text-muted-foreground">
              {t.pages.debtsRemaining}: {formatCurrency(remaining, locale)}
            </p>
            {isPayable ? (
              <p className="text-[0.6rem] text-muted-foreground">
                {t.pages.debtsPayNoteHint}
              </p>
            ) : null}
          </div>

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" size="sm">
                {t.common.cancel}
              </Button>
            </DialogClose>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? t.common.loading : t.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
