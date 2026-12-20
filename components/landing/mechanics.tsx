import { Flame, TrendingUp } from "lucide-react";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n";

export function Mechanics({ t }: { t: Dictionary }) {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Game Loop"
          title={t.landing.mechanicsTitle}
          description={t.landing.mechanicsSubtitle}
          className="mx-auto"
        />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <article className="pixel-panel flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm text-parchment-ink">
                {t.landing.mechXpTitle}
              </span>
              <span className="pixel-chip">Lv 8</span>
            </div>
            <div className="xp-track h-4">
              <div className="xp-fill" style={{ width: "68%" }} />
            </div>
            <div className="flex items-center justify-between text-[0.7rem] text-parchment-muted">
              <span>1.860 XP</span>
              <span className="inline-flex items-center gap-1 text-parchment-ink">
                <TrendingUp className="size-3.5" aria-hidden /> 68%
              </span>
            </div>
            <p className="text-sm text-parchment-muted">{t.landing.mechXpDesc}</p>
          </article>

          <article className="pixel-panel flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm text-parchment-ink">
                {t.landing.mechGoldTitle}
              </span>
              <PixelSprite name="coin" size={28} />
            </div>
            <div className="pixel-inset-parchment flex items-center justify-between p-3">
              <span className="font-number text-[1.6rem] leading-none font-bold text-parchment-ink">1.240</span>
              <span className="border-2 border-pixel-shadow bg-gold px-2 py-1 font-number text-[0.9rem] leading-none font-bold text-[#2a1d16] shadow-pixel-sm">
                +150 GOLD
              </span>
            </div>
            <p className="text-sm text-parchment-muted">
              {t.landing.mechGoldDesc}
            </p>
          </article>

          <article className="pixel-panel flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm text-parchment-ink">
                {t.landing.mechStreakTitle}
              </span>
              <Flame className="size-5 text-hp" aria-hidden />
            </div>
            <div className="pixel-inset-parchment flex items-center justify-between p-3">
              <span className="font-number text-[1.6rem] leading-none font-bold text-parchment-ink">
                12 <span className="text-xs">HARI</span>
              </span>
              <div className="flex gap-1" aria-hidden>
                {Array.from({ length: 7 }).map((_, index) => (
                  <span
                    key={index}
                    className={
                      index < 5
                        ? "size-2.5 border border-parchment-ink bg-gold"
                        : "size-2.5 border border-parchment-ink/40 bg-transparent"
                    }
                  />
                ))}
              </div>
            </div>
            <p className="text-sm text-parchment-muted">
              {t.landing.mechStreakDesc}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
