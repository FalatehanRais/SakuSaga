"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  createTransaction,
  updateTransaction,
} from "@/app/actions/transactions";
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
import type { Category, Transaction, TransactionType } from "@/lib/types/finance";

export function AddTransactionDialog({
  categories,
  t,
  locale,
  variant = "default",
  transaction,
  trigger,
}: {
  categories: Category[];
  t: Dictionary;
  locale: Locale;
  variant?: "default" | "secondary" | "outline";
  /** When set, the dialog edits this transaction instead of creating one. */
  transaction?: Transaction;
  /** Custom trigger element. Defaults to the "Log transaction" button. */
  trigger?: React.ReactNode;
}) {
  const isEdit = Boolean(transaction);
  const initialType = transaction?.type ?? "expense";
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<TransactionType>(initialType);
  const [categoryId, setCategoryId] = useState(() => {
    const current = transaction?.categoryId;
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
      type,
      amount: String(formData.get("amount") ?? ""),
      description: String(formData.get("note") ?? ""),
      categoryId,
    };

    startTransition(async () => {
      const result = transaction
        ? await updateTransaction({ id: transaction.id, ...payload })
        : await createTransaction(payload);

      if (result.status === "saved") {
        if (!transaction) {
          form.reset();
        }
        setOpen(false);
        toast.success(t.common.saved);
        return;
      }

      if (result.status === "demo") {
        if (!transaction) {
          form.reset();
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
          <Button variant={variant} size="sm">
            <Plus aria-hidden />
            {t.dashboard.addTransaction}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? t.pages.transactionsEdit
              : t.dashboard.addTransaction}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? t.pages.transactionsEditDesc
              : t.pages.transactionsSubtitle}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="transaction-type">{t.pages.transactionsType}</Label>
            <Select
              value={type}
              onValueChange={(value) =>
                handleTypeChange(value as TransactionType)
              }
              disabled={isEdit && Boolean(transaction?.debtId)}
            >
              <SelectTrigger id="transaction-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">{t.common.expense}</SelectItem>
                <SelectItem value="income">{t.common.income}</SelectItem>
              </SelectContent>
            </Select>
            {isEdit && transaction?.debtId ? (
              <p className="text-[0.65rem] text-parchment-muted">
                {t.pages.transactionsLinkedHint}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="transaction-amount">
              {t.pages.transactionsAmount}
            </Label>
            <Input
              id="transaction-amount"
              name="amount"
              type="number"
              min={1}
              step={1}
              placeholder="45000"
              defaultValue={transaction?.amount}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="transaction-note">{t.pages.transactionsNote}</Label>
            <Input
              id="transaction-note"
              name="note"
              placeholder={t.pages.transactionsNote}
              defaultValue={transaction?.note.id}
              maxLength={120}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="transaction-category">
              {t.pages.transactionsCategory}
            </Label>
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              disabled={availableCategories.length === 0}
            >
              <SelectTrigger id="transaction-category" className="w-full">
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
