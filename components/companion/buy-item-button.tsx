"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { buyCompanionItem } from "@/app/actions/companion";
import { Button } from "@/components/ui/button";
import type { CompanionItemId } from "@/lib/companion";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function BuyItemButton({
  itemId,
  t,
  className,
}: {
  itemId: CompanionItemId;
  t: Dictionary;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleBuy() {
    if (isPending) return;

    startTransition(async () => {
      const result = await buyCompanionItem({ itemId });

      if (result.status === "bought") {
        toast.success(t.pages.companionBought);
        router.refresh();
        return;
      }

      if (result.status === "owned") {
        toast.info(t.pages.companionOwned);
        router.refresh();
        return;
      }

      if (result.status === "poor") {
        toast.error(t.pages.companionPoor);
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

  return (
    <Button
      type="button"
      size="sm"
      disabled={isPending}
      onClick={handleBuy}
      className={cn("min-h-7 px-2 py-1 text-[0.55rem]", className)}
    >
      {t.pages.companionBuy}
    </Button>
  );
}
