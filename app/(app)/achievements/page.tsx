import type { Metadata } from "next";
import {
  Coins,
  Crown,
  Flame,
  PiggyBank,
  Shield,
  Star,
  Swords,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { getAchievements } from "@/lib/data/achievements";
import { formatNumber, localized } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { Dictionary } from "@/lib/i18n";
import type { Achievement } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

const achievementIcons: Record<Achievement["icon"], LucideIcon> = {
  flame: Flame,
  "piggy-bank": PiggyBank,
  swords: Swords,
  trophy: Trophy,
  shield: Shield,
  star: Star,
  coins: Coins,
  crown: Crown,
};

function rarityStyle(
  rarity: Achievement["rarity"],
  t: Dictionary,
): { label: string; className: string } {
  if (rarity === "epic") {
    return {
      label: t.pages.achievementsEpic,
      className: "border-[#8a6db0]/50 bg-[#8a6db0]/20 text-[#5c3f80]",
    };
  }
  if (rarity === "rare") {
    return {
      label: t.pages.achievementsRare,
      className: "border-[#2f8a86]/40 bg-[#2f8a86]/15 text-[#1f605d]",
    };
  }
  return {
    label: t.pages.achievementsCommon,
    className: "border-parchment-ink/30 bg-parchment-ink/5 text-parchment-muted",
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.achievementsTitle };
}

export default async function AchievementsPage() {
  const { locale, t } = await getI18n();
  const achievements = await getAchievements();
  const unlocked = achievements.filter((achievement) => achievement.unlocked);
  const percent =
    achievements.length > 0
      ? Math.round((unlocked.length / achievements.length) * 100)
      : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        meta="HALL OF FAME"
        title={t.pages.achievementsTitle}
        description={t.pages.achievementsSubtitle}
      />

      <section className="pixel-panel-dark p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center border-2 border-pixel-shadow bg-gold text-[#2a1d16]">
              <Trophy className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-heading text-xs text-foreground">
                {t.pages.achievementsUnlocked}
              </p>
              <p className="text-[0.65rem] text-muted-foreground">
                {unlocked.length} {t.pages.achievementsOf}{" "}
                {achievements.length}
              </p>
            </div>
          </div>
          <span className="font-number text-[1.4rem] font-bold text-gold">{percent}%</span>
        </div>
        <div className="xp-track mt-3 h-3">
          <div className="xp-fill" style={{ width: `${percent}%` }} />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {achievements.map((achievement) => {
          const Icon = achievementIcons[achievement.icon];
          const rarity = rarityStyle(achievement.rarity, t);
          const progress = Math.min(
            100,
            Math.round((achievement.progress / achievement.target) * 100),
          );

          return (
            <article
              key={achievement.id}
              className={cn(
                "relative overflow-hidden p-4",
                achievement.unlocked ? "pixel-panel" : "pixel-panel-dark",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "grid size-11 place-items-center border-2 border-pixel-shadow shadow-pixel-sm",
                    achievement.unlocked
                      ? "bg-parchment-ink text-parchment"
                      : "bg-wood-dark text-muted-foreground grayscale",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span
                  className={cn(
                    "border px-1.5 py-0.5 font-heading text-[0.45rem] uppercase",
                    achievement.unlocked ? rarity.className : "border-border bg-wood-dark text-muted-foreground",
                  )}
                >
                  {rarity.label}
                </span>
              </div>

              <h3
                className={cn(
                  "mt-3 font-heading text-sm",
                  achievement.unlocked
                    ? "text-parchment-ink"
                    : "text-foreground/80",
                )}
              >
                {localized(achievement.name, locale)}
              </h3>
              <p
                className={cn(
                  "mt-1 min-h-10 text-[0.7rem]",
                  achievement.unlocked
                    ? "text-parchment-muted"
                    : "text-muted-foreground",
                )}
              >
                {localized(achievement.description, locale)}
              </p>

              <div className="mt-3 flex items-center justify-between text-[0.55rem]">
                <span
                  className={
                    achievement.unlocked
                      ? "text-parchment-muted"
                      : "text-muted-foreground"
                  }
                >
                  {achievement.unlocked
                    ? t.pages.achievementsUnlocked
                    : `${formatNumber(achievement.progress, locale)} / ${formatNumber(achievement.target, locale)}`}
                </span>
                <span
                  className={cn(
                    "font-number text-[0.9rem] leading-none font-bold",
                    achievement.unlocked ? "text-gold" : "text-muted-foreground",
                  )}
                >
                  {progress}%
                </span>
              </div>
              <div className="mt-1 h-2 border border-current/30 bg-black/20">
                <div
                  className={cn(
                    "h-full",
                    achievement.unlocked ? "bg-gold" : "bg-muted-foreground/40",
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
