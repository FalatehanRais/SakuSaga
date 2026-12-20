"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { saveBudget } from "@/app/actions/budgets";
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
import { localized } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Budget, Category } from "@/lib/types/finance";

export function BudgetDialog({
  categories,
  budget,
  usedCategoryIds = [],
  t,
  locale,
  trigger,
}: {
  categories: Category[];
  /** When set, the dialog edits this budget instead of creating one. */
  budget?: Budget & { category: Category };
  /** Categories that already have a budget this month (add mode only). */
  usedCategoryIds?: string[];
  t: Dictionary;
  locale: Locale;
  trigger?: React.ReactNode;
}) {
  const availableCategories = categories.filter(
    (category) =>
      category.type === "expense" &&
      (category.id === budget?.categoryId ||
        !usedCategoryIds.includes(category.id)),
  );

  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState(
    () => budget?.categoryId ?? availableCategories[0]?.id ?? "",
  );
  const [amount, setAmount] = useState(() =>
    budget ? String(budget.limit) : "",
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await saveBudget({ categoryId, amount });

      if (result.status === "saved") {
        setOpen(false);
        if (!budget) {
          setAmount("");
          setCategoryId("");
        }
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
            {t.pages.budgetsAdd}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {budget ? t.pages.budgetsEdit : t.pages.budgetsAdd}
          </DialogTitle>
          <DialogDescription>{t.pages.budgetsDialogDesc}</DialogDescription>
        </DialogHeader>

        {availableCategories.length === 0 ? (
          <p className="border-2 border-parchment-ink/30 bg-parchment-ink/5 p-3 text-sm text-parchment-muted">
            {t.pages.budgetsAllSet}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="budget-category">
                {t.pages.budgetsCategory}
              </Label>
              <Select
                value={categoryId}
                onValueChange={setCategoryId}
                disabled={Boolean(budget)}
              >
                <SelectTrigger id="budget-category" className="w-full">
                  <SelectValue placeholder={t.pages.budgetsCategory} />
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
              <Label htmlFor="budget-amount">{t.pages.budgetsLimit}</Label>
              <Input
                id="budget-amount"
                type="number"
                min={1}
                step={1}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="500000"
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
        )}
      </DialogContent>
    </Dialog>
  );
}
