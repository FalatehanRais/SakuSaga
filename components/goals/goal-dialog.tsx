"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { createGoal, updateGoal } from "@/app/actions/goals";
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
import type { Dictionary } from "@/lib/i18n";
import type { Goal } from "@/lib/types/finance";

export function GoalDialog({
  goal,
  t,
  trigger,
}: {
  /** When set, the dialog edits this goal instead of creating one. */
  goal?: Goal;
  t: Dictionary;
  trigger?: React.ReactNode;
}) {
  const isEdit = Boolean(goal);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? ""),
      target: String(formData.get("target") ?? ""),
      deadline: String(formData.get("deadline") ?? ""),
    };

    startTransition(async () => {
      const result = goal
        ? await updateGoal({ id: goal.id, ...payload })
        : await createGoal(payload);

      if (result.status === "saved") {
        if (!goal) {
          form.reset();
        }
        setOpen(false);
        toast.success(t.common.saved);
        return;
      }

      if (result.status === "demo") {
        if (!goal) {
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
          <Button size="sm">
            <Plus aria-hidden />
            {t.pages.goalsAdd}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t.pages.goalsEdit : t.pages.goalsAdd}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? t.pages.goalsEditDesc : t.pages.goalsDialogDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="goal-name">{t.pages.goalsName}</Label>
            <Input
              id="goal-name"
              name="name"
              placeholder={t.pages.goalsNamePlaceholder}
              defaultValue={goal?.name.id}
              maxLength={60}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="goal-target">{t.pages.goalsTarget}</Label>
            <Input
              id="goal-target"
              name="target"
              type="number"
              min={1}
              step={1}
              placeholder="5000000"
              defaultValue={goal?.target}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="goal-deadline">{t.pages.goalsDeadline}</Label>
            <Input
              id="goal-deadline"
              name="deadline"
              type="date"
              defaultValue={goal?.deadline ?? ""}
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
