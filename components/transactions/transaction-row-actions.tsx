"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteTransaction } from "@/app/actions/transactions";
import { AddTransactionDialog } from "@/components/dashboard/add-transaction-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Category, Transaction } from "@/lib/types/finance";

export function TransactionRowActions({
  transaction,
  categories,
  t,
  locale,
}: {
  transaction: Transaction;
  categories: Category[];
  t: Dictionary;
  locale: Locale;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await deleteTransaction(transaction.id);

      if (result.status === "deleted") {
        setDeleteOpen(false);
        toast.success(t.common.deleted);
        return;
      }

      if (result.status === "demo") {
        setDeleteOpen(false);
        toast.success(t.common.demoSaved, {
          description: t.dashboard.demoNotice,
        });
        return;
      }

      toast.error(t.common.saveFailed);
    });
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <AddTransactionDialog
        key={`${transaction.id}:${transaction.type}:${transaction.amount}:${transaction.note.id}:${transaction.categoryId}`}
        categories={categories}
        t={t}
        locale={locale}
        transaction={transaction}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label={t.pages.transactionsEdit}
          >
            <Pencil className="size-3.5" aria-hidden />
          </Button>
        }
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-[#a63a28] hover:text-hp"
            aria-label={t.pages.transactionsDelete}
          >
            <Trash2 className="size-3.5" aria-hidden />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t.pages.transactionsDeleteTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {transaction.debtId
                ? t.pages.transactionsDeleteLinkedDesc
                : t.pages.transactionsDeleteDesc}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isPending}
              onClick={handleDelete}
            >
              {isPending ? t.common.loading : t.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
