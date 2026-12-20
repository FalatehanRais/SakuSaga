"use client";

import { Check, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { claimQuest } from "@/app/actions/quests";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import { formatNumber, localized } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Quest } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

function formatTimeLeft(): string {
  const now = new Date();
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const diff = end.getTime() - now.getTime();
  if (diff <= 0) return "00:00";
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function QuestList({
  quests,
  t,
  locale,
  className,
  title,
  subtitle,
}: {
  quests: Quest[];
  t: Dictionary;
  locale: Locale;
  className?: string;
  title?: string;
  subtitle?: string;
}) {
  const [claimed, setClaimed] = useState<string[]>(
    quests.filter((quest) => quest.claimed).map((quest) => quest.id),
  );
  const [pending, setPending] = useState<string | null>(null);
  // Computed on the client after hydration: the server timezone/clock differs
  // from the browser's, so rendering this during SSR triggers a mismatch.
  const [timeLeft, setTimeLeft] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const update = () => setTimeLeft(formatTimeLeft());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  async function claim(quest: Quest) {
    if (pending) return;

    setPending(quest.id);
    const result = await claimQuest(quest.id);
    setPending(null);

    if (result.status === "error") {
      toast.error(t.common.saveFailed);
      router.refresh();
      return;
    }

    setClaimed((current) => [...current, quest.id]);
    toast.success(t.pages.questsCompleted, {
      description: `+${quest.rewardXp} XP · +${quest.rewardGold} Gold`,
      icon: <PixelSprite name="star" size={18} />,
    });
    router.refresh();
  }

  return (
    <section className={className}>
      <div className="pixel-panel h-full p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-heading text-sm text-parchment-ink">
              {title ?? t.dashboard.questsTitle}
            </h3>
            <p className="mt-1 text-xs text-parchment-muted">
              {subtitle ?? t.dashboard.questsSubtitle}
            </p>
          </div>
          <span className="pixel-chip text-[0.55rem]" aria-live="polite" aria-atomic="true">
            {t.dashboard.questsReset} {timeLeft ?? "--:--"}
          </span>
        </div>

        <ul className="mt-4 divide-y-2 divide-parchment-ink/15">
          {quests.map((quest) => {
            const isDone = quest.current >= quest.target;
            const isClaimed = claimed.includes(quest.id);
            const percent = Math.min(
              100,
              Math.round((quest.current / quest.target) * 100),
            );

            return (
              <li
                key={quest.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center border-2 border-parchment-ink/50",
                    isDone
                      ? "bg-success/30 text-[#3f5f1d]"
                      : "bg-parchment-ink/10 text-parchment-muted",
                  )}
                  aria-hidden
                >
                  {isDone ? <Check className="size-4" /> : <Sparkles className="size-3.5" />}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-heading text-[0.68rem] text-parchment-ink">
                    {localized(quest.title, locale)}
                  </p>
                  <p className="mt-0.5 text-[0.7rem] text-parchment-muted">
                    {localized(quest.description, locale)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-3 flex-1 border border-parchment-ink/40 bg-parchment-ink/10" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${localized(quest.title, locale)} progress`}>
                      <div
                        className="h-full bg-gold"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="font-number text-[0.85rem] leading-none font-bold text-parchment-muted">
                      {quest.current}/{quest.target}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <span className="inline-flex items-center gap-1 text-[0.55rem] text-parchment-muted">
                    <span className="font-number text-[0.85rem] leading-none font-bold text-gold">+{formatNumber(quest.rewardXp, locale)} XP</span>
                    <span aria-hidden>·</span>
                    <span className="font-number text-[0.85rem] leading-none font-bold text-[#8a5a12]">+{quest.rewardGold} G</span>
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant={isClaimed ? "ghost" : "default"}
                    disabled={!isDone || isClaimed || pending === quest.id}
                    onClick={() => claim(quest)}
                    className={cn(
                      "min-w-20 disabled:bg-none disabled:bg-parchment-deep disabled:text-parchment-muted disabled:opacity-100",
                      isClaimed && "text-parchment-muted",
                    )}
                  >
                    {isClaimed
                      ? t.dashboard.questsClaimed
                      : isDone
                        ? t.dashboard.questsClaim
                        : (
                            <span className="font-number text-[0.95rem] leading-none font-bold">
                              {quest.current}/{quest.target}
                            </span>
                          )}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}