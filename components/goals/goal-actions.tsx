"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteGoal } from "@/app/actions/goals";
import { GoalDialog } from "@/components/goals/goal-dialog";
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
import type { Goal } from "@/lib/types/finance";

export function GoalActions({ goal, t }: { goal: Goal; t: Dictionary }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await deleteGoal(goal.id);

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
      <GoalDialog
        key={`${goal.id}:${goal.name.id}:${goal.target}:${goal.deadline ?? ""}`}
        goal={goal}
        t={t}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            className="size-7 min-h-7 text-parchment-muted hover:text-parchment-ink"
            aria-label={t.pages.goalsEdit}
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
            aria-label={t.pages.goalsDelete}
          >
            <Trash2 className="size-3.5" aria-hidden />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.pages.goalsDeleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.pages.goalsDeleteDesc}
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
