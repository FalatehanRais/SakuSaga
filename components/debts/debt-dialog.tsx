"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { createDebt, updateDebt } from "@/app/actions/debts";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Dictionary } from "@/lib/i18n";
import type { Debt } from "@/lib/types/finance";

export function DebtDialog({
  debt,
  t,
  trigger,
}: {
  /** When set, the dialog edits this debt instead of creating one. */
  debt?: Debt;
  t: Dictionary;
  trigger?: React.ReactNode;
}) {
  const isEdit = Boolean(debt);
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<"payable" | "receivable">(
    debt?.direction ?? "payable",
  );
  const [isPending, startTransition] = useTransition();
  const directionLocked = Boolean(debt && debt.paid > 0);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      counterparty: String(formData.get("counterparty") ?? ""),
      direction,
      amount: String(formData.get("amount") ?? ""),
      dueDate: String(formData.get("dueDate") ?? ""),
      note: String(formData.get("note") ?? ""),
    };

    startTransition(async () => {
      const result = debt
        ? await updateDebt({ id: debt.id, ...payload })
        : await createDebt(payload);

      if (result.status === "saved") {
        if (!debt) {
          form.reset();
          setDirection("payable");
        }
        setOpen(false);
        toast.success(t.common.saved);
        return;
      }

      if (result.status === "demo") {
        if (!debt) {
          form.reset();
          setDirection("payable");
        }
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
        {trigger ?? (
          <Button size="sm">
            <Plus aria-hidden />
            {t.pages.debtsAdd}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t.pages.debtsEdit : t.pages.debtsAdd}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? t.pages.debtsEditDesc : t.pages.debtsDialogDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="debt-direction">{t.pages.debtsDirection}</Label>
            <Select
              value={direction}
              onValueChange={(value) =>
                setDirection(value as "payable" | "receivable")
              }
              disabled={directionLocked}
            >
              <SelectTrigger id="debt-direction" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="payable">{t.pages.debtsOwe}</SelectItem>
                <SelectItem value="receivable">{t.pages.debtsOwed}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="debt-counterparty">
              {t.pages.debtsCounterparty}
            </Label>
            <Input
              id="debt-counterparty"
              name="counterparty"
              placeholder={t.pages.debtsCounterparty}
              defaultValue={debt?.counterparty}
              maxLength={60}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="debt-amount">{t.pages.debtsAmount}</Label>
            <Input
              id="debt-amount"
              name="amount"
              type="number"
              min={1}
              step={1}
              placeholder="250000"
              defaultValue={debt?.amount}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="debt-due">{t.pages.debtsDue}</Label>
            <Input
              id="debt-due"
              name="dueDate"
              type="date"
              defaultValue={debt?.dueDate ?? ""}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="debt-note">{t.pages.debtsNote}</Label>
            <Input
              id="debt-note"
              name="note"
              placeholder={t.pages.debtsNote}
              defaultValue={debt?.note.id}
              maxLength={120}
            />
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
