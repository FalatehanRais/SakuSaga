"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { feedCompanion } from "@/app/actions/companion";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function FeedButton({
  t,
  className,
  label,
}: {
  t: Dictionary;
  className?: string;
  label?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [burst, setBurst] = useState(false);
  const router = useRouter();

  async function handleFeed() {
    if (isPending) return;

    startTransition(async () => {
      setBurst(true);
      const result = await feedCompanion();
      setTimeout(() => setBurst(false), 400);

      if (result.status === "fed") {
        toast.success(t.pages.companionFed, {
          description: t.pages.companionFeedDesc,
          icon: <PixelSprite name="coin" size={16} aria-hidden />,
        });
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
          icon: <PixelSprite name="coin" size={16} aria-hidden />,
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
      onClick={handleFeed}
      className={cn(
        "relative overflow-hidden group",
        burst && "companion-feed-burst",
        className,
      )}
    >
      <PixelSprite
        name="utensils"
        size={14}
        className="group-hover:animate-bounce"
      />
      <span className="text-[0.6rem]">{label ?? t.pages.companionFeed}</span>
    </Button>
  );
}
