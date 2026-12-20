"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  createRecurring,
  updateRecurring,
} from "@/app/actions/recurring";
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
import { toDateInput } from "@/lib/date-range";
import { localized } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type {
  Category,
  RecurrenceFrequency,
  RecurringRule,
  TransactionType,
} from "@/lib/types/finance";

export function RecurringDialog({
  categories,
  t,
  locale,
  rule,
  trigger,
}: {
  categories: Category[];
  t: Dictionary;
  locale: Locale;
  /** When set, the dialog edits this rule instead of creating one. */
  rule?: RecurringRule;
  trigger?: React.ReactNode;
}) {
  const isEdit = Boolean(rule);
  const initialType = rule?.type ?? "expense";
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<TransactionType>(initialType);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(
    rule?.frequency ?? "monthly",
  );
  const [categoryId, setCategoryId] = useState(() => {
    const current = rule?.category?.id;
    if (current && categories.some((category) => category.id === current)) {
      return current;
    }
    return categories.find((category) => category.type === initialType)?.id ?? "";
  });
  const [isPending, startTransition] = useTransition();

  const availableCategories = categories.filter(
    (category) => category.type === type,
  );

  function handleTypeChange(next: TransactionType) {
    setType(next);
    setCategoryId(
      categories.find((category) => category.type === next)?.id ?? "",
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      description: String(formData.get("description") ?? ""),
      type,
      amount: String(formData.get("amount") ?? ""),
      categoryId,
      frequency,
      nextRunOn: String(formData.get("nextRunOn") ?? ""),
    };

    startTransition(async () => {
      const result = rule
        ? await updateRecurring({ id: rule.id, ...payload })
        : await createRecurring(payload);

      if (result.status === "saved") {
        if (!rule) {
          form.reset();
          setType("expense");
          setFrequency("monthly");
          setCategoryId(
            categories.find((category) => category.type === "expense")?.id ??
              "",
          );
        }
        setOpen(false);
        toast.success(t.common.saved);
        return;
      }

      if (result.status === "demo") {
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
            {t.pages.recurringAdd}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t.pages.recurringEdit : t.pages.recurringAdd}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? t.pages.recurringEditDesc
              : t.pages.recurringDialogDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="recurring-description">
              {t.pages.recurringDescription}
            </Label>
            <Input
              id="recurring-description"
              name="description"
              placeholder={t.pages.recurringDescriptionPlaceholder}
              defaultValue={rule?.description}
              maxLength={120}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="recurring-type">{t.pages.recurringType}</Label>
            <Select
              value={type}
              onValueChange={(value) =>
                handleTypeChange(value as TransactionType)
              }
            >
              <SelectTrigger id="recurring-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">{t.common.expense}</SelectItem>
                <SelectItem value="income">{t.common.income}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="recurring-amount">
              {t.pages.recurringAmount}
            </Label>
            <Input
              id="recurring-amount"
              name="amount"
              type="number"
              min={1}
              step={1}
              placeholder="250000"
              defaultValue={rule?.amount}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="recurring-category">
              {t.pages.recurringCategory}
            </Label>
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              disabled={availableCategories.length === 0}
            >
              <SelectTrigger id="recurring-category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {localized(category.name, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="recurring-frequency">
              {t.pages.recurringFrequency}
            </Label>
            <Select
              value={frequency}
              onValueChange={(value) =>
                setFrequency(value as RecurrenceFrequency)
              }
            >
              <SelectTrigger id="recurring-frequency" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">
                  {t.pages.recurringFrequencyDaily}
                </SelectItem>
                <SelectItem value="weekly">
                  {t.pages.recurringFrequencyWeekly}
                </SelectItem>
                <SelectItem value="monthly">
                  {t.pages.recurringFrequencyMonthly}
                </SelectItem>
                <SelectItem value="yearly">
                  {t.pages.recurringFrequencyYearly}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="recurring-next-run">
              {t.pages.recurringNextRun}
            </Label>
            <Input
              id="recurring-next-run"
              name="nextRunOn"
              type="date"
              defaultValue={rule?.nextRunOn ?? toDateInput(new Date())}
              required
            />
          </div>

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" size="sm">
                {t.common.cancel}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              size="sm"
              disabled={isPending || !categoryId}
            >
              {isPending ? t.common.loading : t.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
