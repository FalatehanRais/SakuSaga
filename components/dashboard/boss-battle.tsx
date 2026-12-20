"use client";

import { CalendarClock, SkipForward, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { claimBossReward } from "@/app/actions/bosses";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import { formatCurrencyCompact, formatNumber, localized } from "@/lib/format";
import { bossDamagePercent, bossHpPercent, isBossEnraged } from "@/lib/game";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Boss } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

interface BossBattleProps {
  boss: Boss;
  t: Dictionary;
  locale: Locale;
  className?: string;
  ctaHref?: string;
  ctaLabel?: string;
  /** Whether the persisted battle row exists and is defeated but unclaimed. */
  canClaim?: boolean;
  /** Month string (YYYY-MM) for the claim action key. */
  claimMonth?: string;
}

export function BossBattle({
  boss,
  t,
  locale,
  className,
  ctaHref = "/budgets",
  ctaLabel,
  canClaim = false,
  claimMonth,
}: BossBattleProps) {
  const hpPercent = bossHpPercent(boss);
  const damage = bossDamagePercent(boss);
  const enraged = isBossEnraged(boss);
  const defeated = hpPercent <= 0;
  const [isClaiming, setIsClaiming] = useState(false);
  const [confetti, setConfetti] = useState(false);

  async function handleClaim() {
    if (isClaiming || !claimMonth) return;

    setIsClaiming(true);
    const result = await claimBossReward({ month: claimMonth });
    setIsClaiming(false);

    if (result.status === "claimed") {
      setConfetti(true);
      setTimeout(() => setConfetti(false), 600);
      toast.success(t.pages.bossRewardClaimed, {
        description: `+${formatNumber(boss.rewardXp, locale)} XP · +${boss.rewardGold} G`,
        icon: <PixelSprite name="star" size={18} aria-hidden />,
      });
      return;
    }

    if (result.status === "demo") {
      toast.success(t.common.demoSaved, {
        description: t.dashboard.demoNotice,
        icon: <PixelSprite name="star" size={18} aria-hidden />,
      });
      return;
    }

    toast.error(t.common.saveFailed);
  }

  return (
    <section className={className}>
      <div className="pixel-panel-dark relative flex h-full flex-col overflow-hidden p-4 sm:p-5">
        <PixelSprite
          name="skull"
          size={72}
          className="absolute -top-2 -right-2 opacity-20"
          aria-hidden
        />

        {confetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-gold"
                style={{
                  top: `${20 + (i % 4) * 15}%`,
                  left: `${10 + (i % 6) * 14}%`,
                  width: "6px",
                  height: "6px",
                  animation: `confetti-${i} 0.6s ${(i * 50)}ms ease-out forwards`,
                }}
              />
            ))}
            <style dangerouslySetInnerHTML={{
              __html: [
                "@keyframes confetti-0{to{transform:translate(6px,-120px) rotate(720deg);opacity:0}}",
                "@keyframes confetti-1{to{transform:translate(-4px,-110px) rotate(-680deg);opacity:0}}",
                "@keyframes confetti-2{to{transform:translate(8px,-130px) rotate(800deg);opacity:0}}",
                "@keyframes confetti-3{to{transform:translate(-6px,-100px) rotate(-720deg);opacity:0}}",
                "@keyframes confetti-4{to{transform:translate(4px,-125px) rotate(760deg);opacity:0}}",
                "@keyframes confetti-5{to{transform:translate(-2px,-115px) rotate(-700deg);opacity:0}}",
                "@keyframes confetti-6{to{transform:translate(10px,-135px) rotate(840deg);opacity:0}}",
                "@keyframes confetti-7{to{transform:translate(-8px,-105px) rotate(-740deg);opacity:0}}",
                "@keyframes confetti-8{to{transform:translate(2px,-128px) rotate(780deg);opacity:0}}",
                "@keyframes confetti-9{to{transform:translate(-10px,-122px) rotate(-820deg);opacity:0}}",
                "@keyframes confetti-10{to{transform:translate(6px,-118px) rotate(750deg);opacity:0}}",
                "@keyframes confetti-11{to{transform:translate(-6px,-132px) rotate(-790deg);opacity:0}}",
              ].join(""),
            }} />
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="banner banner-red text-[0.55rem]">
            {t.dashboard.bossTitle}
          </span>
          {enraged ? (
            <span className="pixel-chip border-hp text-hp uppercase" aria-live="polite">
              {t.dashboard.bossEnraged}
            </span>
          ) : null}
          {defeated && !canClaim ? (
            <span className="pixel-chip border-success text-success uppercase">
              {t.pages.bossDefeated}
            </span>
          ) : null}
          {canClaim ? (
            <span className="pixel-chip border-gold text-gold uppercase" aria-live="polite">
              {t.pages.bossRewardReady}
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="border-2 border-pixel-shadow bg-[#1d130d] p-1.5" aria-hidden>
            <PixelSprite name="skull" size={40} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-heading text-lg text-foreground">
              {localized(boss.name, locale)}
            </h3>
            <p className="mt-0.5 text-[0.7rem] leading-snug text-muted-foreground">
              {t.dashboard.bossDesc}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between font-heading text-[0.6rem] text-muted-foreground">
            <span>{t.dashboard.bossHp}</span>
            <span className={cn("font-number text-[0.95rem] leading-none font-bold", enraged ? "text-hp" : "text-gold")} aria-live="polite">
              {hpPercent}%
            </span>
          </div>
          <div className="hp-track mt-1.5 h-4" role="progressbar" aria-valuenow={hpPercent} aria-valuemin={0} aria-valuemax={100} aria-label={`${localized(boss.name, locale)} HP ${hpPercent}% tersisa`}>
            <div className={cn("hp-fill", enraged && "animate-pulse", defeated && "bg-success")} style={{ width: `${hpPercent}%` }} />
          </div>
          <div className="mt-1 flex justify-between font-number text-[1.05rem] leading-none font-bold text-muted-foreground">
            <span>{formatCurrencyCompact(boss.hp, locale)}</span>
            <span>{formatCurrencyCompact(boss.maxHp, locale)}</span>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2">
          <div className="border-2 border-pixel-shadow bg-wood-dark p-2">
            <dt className="text-[0.55rem] tracking-wider text-muted-foreground uppercase">
              {t.dashboard.bossDamage}
            </dt>
            <dd className="mt-0.5 font-number text-lg leading-none font-bold text-gold" aria-live="polite">
              {damage}%
            </dd>
          </div>
          <div className="border-2 border-pixel-shadow bg-wood-dark p-2">
            <dt className="inline-flex items-center gap-1 text-[0.55rem] tracking-wider text-muted-foreground uppercase">
              <CalendarClock className="size-3" aria-hidden />
              {t.dashboard.bossDaysLeft}
            </dt>
            <dd className="mt-0.5 font-number text-lg leading-none font-bold text-foreground">
              {boss.daysLeft}
            </dd>
          </div>
        </dl>

        <div className="mt-3 flex items-center justify-between gap-2 border-2 border-pixel-shadow bg-wood-dark px-2.5 py-1.5 text-[0.6rem]">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <PixelSprite name="coin" size={14} aria-hidden />
            {t.dashboard.bossReward}
          </span>
          <span className="font-number text-[0.9rem] leading-none font-bold text-gold">
            +{formatNumber(boss.rewardGold, locale)} G / +
            {formatNumber(boss.rewardXp, locale)} XP
          </span>
        </div>

        <div className="mt-auto pt-3 flex flex-col gap-2">
          {canClaim && !isClaiming ? (
            <Button
              type="button"
              size="sm"
              variant="default"
              className="w-full"
              onClick={handleClaim}
              disabled={defeated && hpPercent > 0}
            >
              <Sparkles className="size-3.5" aria-hidden />
              {t.pages.bossClaimReward}
            </Button>
          ) : isClaiming ? (
            <Button type="button" size="sm" variant="secondary" className="w-full" disabled>
              <span className="flex items-center justify-center gap-1">
                <Sparkles className="size-3.5 animate-spin" aria-hidden />
                {t.pages.bossClaiming}
              </span>
            </Button>
          ) : (
            <Button asChild variant="secondary" size="sm" className="w-full">
              <Link href={ctaHref}>
                <SkipForward aria-hidden />
                {ctaLabel ?? t.dashboard.bossCta}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}