"use client";

import { Pencil, Repeat, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteRecurring, runRecurring } from "@/app/actions/recurring";
import { RecurringDialog } from "@/components/recurring/recurring-dialog";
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
import type { Category, RecurringRule } from "@/lib/types/finance";

export function RecurringRowActions({
  rule,
  categories,
  t,
  locale,
}: {
  rule: RecurringRule;
  categories: Category[];
  t: Dictionary;
  locale: Locale;
}) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleRun() {
    startTransition(async () => {
      const result = await runRecurring(rule.id);

      if (result.status === "saved") {
        toast.success(t.pages.recurringRunSuccess);
        router.refresh();
        return;
      }

      if (result.status === "demo") {
        toast.success(t.common.demoSaved, {
          description: t.dashboard.demoNotice,
        });
        return;
      }

      toast.error(t.common.saveFailed);
    });
  }

  function handleDelete(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await deleteRecurring(rule.id);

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
    <div className="flex items-center justify-end gap-0.5">
      <Button
        variant="ghost"
        size="icon"
        className="size-7 min-h-7 text-parchment-muted hover:text-parchment-ink"
        aria-label={t.pages.recurringRun}
        title={t.pages.recurringRun}
        disabled={isPending || !rule.active || !rule.category}
        onClick={handleRun}
      >
        <Repeat className="size-3.5" aria-hidden />
      </Button>

      <RecurringDialog
        key={`${rule.id}:${rule.description}:${rule.type}:${rule.amount}:${rule.frequency}:${rule.nextRunOn}`}
        rule={rule}
        categories={categories}
        t={t}
        locale={locale}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            className="size-7 min-h-7 text-parchment-muted hover:text-parchment-ink"
            aria-label={t.pages.recurringEdit}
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
            aria-label={t.pages.recurringDelete}
          >
            <Trash2 className="size-3.5" aria-hidden />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t.pages.recurringDeleteTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.pages.recurringDeleteDesc}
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
