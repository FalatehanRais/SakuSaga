import { Flame } from "lucide-react";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { formatNumber } from "@/lib/format";
import { getPlayerTitle, getXpProgress } from "@/lib/game";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Player } from "@/lib/types/finance";

export function HeroStatus({
  player,
  t,
  locale,
}: {
  player: Player;
  t: Dictionary;
  locale: Locale;
}) {
  const progress = getXpProgress(player.totalXp);

  return (
    <section className="pixel-panel pixel-panel-3d relative overflow-hidden p-5 sm:p-6">
      <PixelSprite
        name="star"
        size={20}
        className="absolute top-3 right-4 opacity-40"
      />

      <div className="grid gap-5 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0 border-3 border-pixel-shadow bg-[#263a22] p-2 shadow-pixel">
            <PixelSprite name="slime" size={64} />
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 border-2 border-pixel-shadow bg-gold px-2 py-1 font-number text-[0.9rem] leading-none font-bold whitespace-nowrap text-[#2a1d16]">
              {t.dashboard.playerLevelLabel} {progress.level}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-heading text-[0.55rem] tracking-[0.18em] text-parchment-muted uppercase">
              {t.dashboard.playerTitle}
            </p>
            <h2 className="mt-1 truncate text-xl text-parchment-ink">
              {player.name}
            </h2>
            <p className="mt-1 text-xs text-parchment-muted">
              {getPlayerTitle(progress.level, t.dashboard.playerTitles)}
            </p>
          </div>
        </div>

        <div className="lg:px-4">
          <div className="flex items-center justify-between font-number text-[0.9rem] leading-none font-bold text-parchment-muted">
            <span>
              {t.common.xp} {formatNumber(progress.total, locale)}
            </span>
            <span>
              {progress.current}/{progress.required}
            </span>
          </div>
          <div className="xp-track mt-1.5 h-4">
            <div
              className="xp-fill"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[0.7rem] text-parchment-muted">
            {progress.required - progress.current} XP{" "}
            {t.dashboard.nextLevel} {progress.level + 1}
          </p>
        </div>

        <div className="flex items-stretch gap-2">
          <div className="pixel-inset-parchment flex min-w-20 flex-col items-center px-3 py-2">
            <PixelSprite name="coin" size={22} />
            <span className="mt-1 font-number text-lg leading-none font-bold text-parchment-ink">
              {formatNumber(player.gold, locale)}
            </span>
            <span className="text-[0.55rem] tracking-wider text-parchment-muted uppercase">
              {t.common.gold}
            </span>
          </div>
          <div className="pixel-inset-parchment flex min-w-20 flex-col items-center px-3 py-2">
            <Flame className="size-5 text-hp" aria-hidden />
            <span className="mt-1 font-number text-lg leading-none font-bold text-parchment-ink">
              {player.streak}
            </span>
            <span className="text-[0.55rem] tracking-wider text-parchment-muted uppercase">
              {t.dashboard.streakLabel}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
