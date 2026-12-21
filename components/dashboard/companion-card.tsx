import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { FeedButton } from "@/components/pixel/feed-button";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { formatNumber } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Companion } from "@/lib/types/finance";

export function CompanionCard({
  companion,
  t,
  locale,
  className,
}: {
  companion: Companion;
  t: Dictionary;
  locale: Locale;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="pixel-panel-teal pixel-panel-3d relative overflow-hidden p-4">
        <PixelSprite
          name="star"
          size={18}
          className="absolute top-12 right-4 opacity-30"
        />
        <div className="relative flex items-center justify-between gap-2">
          <h3 className="font-heading text-xs tracking-wider uppercase">
            {t.dashboard.companionTitle}
          </h3>
          <span className="pixel-chip text-[0.5rem]">
            LV {companion.level}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="border-2 border-pixel-shadow bg-[#1e3330] p-2 shadow-pixel-sm">
            <PixelSprite
              name="slime"
              size={52}
              className="motion-pause animate-bob"
            />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-base">{companion.name}</p>
            <p className="text-[0.7rem]">
              {t.dashboard.companionMood}
            </p>
            <p className="mt-1 text-[0.65rem] leading-snug">
              {t.dashboard.companionLine}
            </p>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          {[
            [t.pages.companionMood, companion.mood, "bg-gold"],
            [t.pages.companionEnergy, companion.energy, "bg-xp"],
            [t.pages.companionBond, companion.bond, "bg-hp-bright"],
          ].map(([label, value, color]) => (
            <div key={String(label)}>
              <div className="flex justify-between text-[0.55rem]">
                <span>{label}</span>
                <span>{value}%</span>
              </div>
              <div className="mt-1 h-1.5 border border-pixel-shadow bg-black/30">
                <div
                  className={`h-full ${color}`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <FeedButton
            t={t}
            className="flex-1"
            label={t.dashboard.companionCta}
          />
          <Link
            href="/companion"
            aria-label={t.pages.companionTitle}
            className="grid size-9 shrink-0 place-items-center border-2 border-pixel-shadow bg-black/25 text-white transition-colors duration-150 hover:bg-black/40"
          >
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <p className="mt-2 text-right text-[0.55rem]">
          {formatNumber(companion.bond, locale)} / 100
        </p>
      </div>
    </section>
  );
}
