"use client";

import { Coins } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { contributeToGoal } from "@/app/actions/goals";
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
import { localized } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Goal } from "@/lib/types/finance";

export function ContributeDialog({
  goal,
  t,
  locale,
}: {
  goal: Goal;
  t: Dictionary;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await contributeToGoal({
        goalId: goal.id,
        amount: String(formData.get("amount") ?? ""),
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
        <Button variant="secondary" size="sm" className="mt-3 w-full">
          <Coins aria-hidden />
          {t.pages.goalsContribute}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t.pages.goalsContribute} — {localized(goal.name, locale)}
          </DialogTitle>
          <DialogDescription>
            {t.pages.goalsContributeDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="goal-contribution-amount">
              {t.pages.goalsAmount}
            </Label>
            <Input
              id="goal-contribution-amount"
              name="amount"
              type="number"
              min={1}
              step={1}
              placeholder="100000"
              required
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
