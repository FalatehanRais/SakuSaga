"use client";

import { Download, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteAccount } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Dictionary } from "@/lib/i18n";

export function AccountDataPanel({
  t,
  demo,
}: {
  t: Dictionary;
  demo: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteAccount();

      if (result.status === "demo") {
        toast.message(t.common.demoBadge, {
          description: t.dashboard.demoNotice,
        });
        setOpen(false);
        return;
      }

      if (result.status === "error") {
        toast.error(t.common.saveFailed);
        setOpen(false);
      }
    });
  }

  return (
    <section className="pixel-panel p-4">
      <h3 className="font-heading text-xs text-parchment-ink">
        {t.pages.settingsDataTitle}
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
        {t.pages.settingsExportDesc}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {demo ? (
          <Button type="button" variant="outline" size="sm" disabled>
            <Download aria-hidden />
            {t.pages.settingsExport}
          </Button>
        ) : (
          <Button asChild variant="outline" size="sm">
            <a href="/settings/export" download>
              <Download aria-hidden />
              {t.pages.settingsExport}
            </a>
          </Button>
        )}
      </div>

      <div className="mt-4 border-t-2 border-destructive/30 pt-4">
        <p className="text-xs leading-relaxed text-parchment-muted">
          {t.pages.settingsDeleteDesc}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 border-destructive/60 text-destructive hover:bg-destructive/10"
          onClick={() => setOpen(true)}
          disabled={demo}
        >
          <Trash2 aria-hidden />
          {t.pages.settingsDelete}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.pages.settingsDeleteConfirmTitle}</DialogTitle>
            <DialogDescription>
              {t.pages.settingsDeleteConfirmDesc}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="button"
              size="sm"
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleDelete}
              disabled={isPending}
            >
              <Trash2 aria-hidden />
              {t.pages.settingsDeleteConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
