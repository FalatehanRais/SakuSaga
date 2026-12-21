import { Flame, Sparkles } from "lucide-react";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n";

export function Mechanics({ t }: { t: Dictionary }) {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div data-reveal>
          <SectionHeading
            align="left"
            eyebrow={t.landing.mechanicsEyebrow}
            title={t.landing.mechanicsTitle}
            description={t.landing.mechanicsSubtitle}
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          <article
            data-reveal
            style={{ animationDelay: "60ms" }}
            className="pixel-panel pixel-panel-3d group flex flex-col overflow-hidden p-5 transition-transform duration-150 hover:-translate-y-1 motion-reduce:transform-none sm:p-6 lg:col-span-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-2 font-heading text-[0.6rem] tracking-[0.16em] text-parchment-muted uppercase">
                  <Sparkles className="size-3.5 text-gold" aria-hidden />
                  {t.common.xp}
                </p>
                <h3 className="mt-1 font-heading text-lg text-parchment-ink">
                  {t.landing.mechXpTitle}
                </h3>
              </div>
              <span className="pixel-chip">{t.landing.previewLevel}</span>
            </div>

            <div
              aria-hidden
              className="pixel-inset-parchment mt-5 p-4"
            >
              <div className="flex items-end justify-between gap-3">
                <span className="grid size-11 place-items-center border-2 border-pixel-shadow bg-[#263a22] shadow-pixel-sm transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transform-none">
                  <PixelSprite name="slime" size={34} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="xp-track h-4">
                    <div className="xp-fill" style={{ width: "68%" }} />
                  </div>
                  <div className="mt-2 flex justify-between font-number text-[0.65rem] font-bold text-parchment-muted">
                    <span>{t.common.xp}</span>
                    <span>{t.landing.previewLevel}</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-parchment-muted">
              {t.landing.mechXpDesc}
            </p>
          </article>

          <div className="grid gap-5 lg:col-span-5">
            <article
              data-reveal
              style={{ animationDelay: "110ms" }}
              className="pixel-panel group flex flex-col p-5 transition-transform duration-150 hover:-translate-y-1 motion-reduce:transform-none"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-heading text-base text-parchment-ink">
                  {t.landing.mechGoldTitle}
                </h3>
                <div aria-hidden className="flex items-center gap-1">
                  <PixelSprite
                    name="coin"
                    size={22}
                    className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:-rotate-6 motion-reduce:transform-none"
                  />
                  <PixelSprite
                    name="coin"
                    size={30}
                    className="transition-transform duration-150 group-hover:-translate-y-1 motion-reduce:transform-none"
                  />
                  <PixelSprite
                    name="coin"
                    size={22}
                    className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:rotate-6 motion-reduce:transform-none"
                  />
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-parchment-muted">
                {t.landing.mechGoldDesc}
              </p>
            </article>

            <article
              data-reveal
              style={{ animationDelay: "160ms" }}
              className="pixel-panel-dark pixel-panel-3d group flex flex-col p-5 transition-transform duration-150 hover:-translate-y-1 motion-reduce:transform-none"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-heading text-base text-foreground">
                  {t.landing.mechStreakTitle}
                </h3>
                <span className="inline-flex items-center gap-1.5 font-heading text-[0.6rem] tracking-wider text-gold uppercase">
                  <Flame
                    className="size-4 text-hp transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                    aria-hidden
                  />
                  {t.common.streak}
                </span>
              </div>
              <div aria-hidden className="mt-3 flex gap-1.5">
                {Array.from({ length: 7 }).map((_, index) => (
                  <span
                    key={index}
                    className={
                      index < 5
                        ? "h-3 flex-1 border-2 border-pixel-shadow bg-gold shadow-pixel-sm transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                        : "h-3 flex-1 border-2 border-pixel-shadow bg-wood-dark"
                    }
                    style={
                      index < 5
                        ? { transitionDelay: `${index * 35}ms` }
                        : undefined
                    }
                  />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {t.landing.mechStreakDesc}
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
