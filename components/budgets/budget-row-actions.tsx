"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteBudget } from "@/app/actions/budgets";
import { BudgetDialog } from "@/components/budgets/budget-dialog";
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
import type { Budget, Category } from "@/lib/types/finance";

export function BudgetRowActions({
  item,
  categories,
  t,
  locale,
}: {
  item: Budget & { category: Category };
  categories: Category[];
  t: Dictionary;
  locale: Locale;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await deleteBudget(item.categoryId);

      if (result.status === "deleted") {
        setDeleteOpen(false);
        toast.success(t.common.deletedItem);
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
    <div className="flex items-center gap-0.5">
      <BudgetDialog
        categories={categories}
        budget={item}
        t={t}
        locale={locale}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            className="size-7 min-h-7 text-parchment-muted hover:text-parchment-ink"
            aria-label={t.pages.budgetsEdit}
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
            className="size-7 min-h-7 text-[#a63a28] hover:text-hp"
            aria-label={t.pages.budgetsDelete}
          >
            <Trash2 className="size-3.5" aria-hidden />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.pages.budgetsDeleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.pages.budgetsDeleteDesc}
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
