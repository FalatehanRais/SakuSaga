import {
  ArrowRight,
  Coins,
  Egg,
  HandCoins,
  ScrollText,
  Swords,
  Target,
} from "lucide-react";
import Link from "next/link";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n";

export function FeatureGrid({ t }: { t: Dictionary }) {
  const secondaryFeatures = [
    {
      icon: Coins,
      index: "01",
      title: t.landing.feature1Title,
      desc: t.landing.feature1Desc,
    },
    {
      icon: ScrollText,
      index: "03",
      title: t.landing.feature3Title,
      desc: t.landing.feature3Desc,
    },
    {
      icon: Target,
      index: "04",
      title: t.landing.feature4Title,
      desc: t.landing.feature4Desc,
    },
    {
      icon: HandCoins,
      index: "05",
      title: t.landing.feature5Title,
      desc: t.landing.feature5Desc,
    },
  ];

  return (
    <section
      id="features"
      className="relative border-b-2 border-pixel-shadow py-20 sm:py-24"
    >
      <div
        aria-hidden
        className="pixel-grid-bg absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]"
      />
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div data-reveal>
          <SectionHeading
            align="left"
            eyebrow={t.landing.featuresEyebrow}
            title={t.landing.featuresTitle}
            description={t.landing.featuresSubtitle}
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <article
            data-reveal
            style={{ animationDelay: "60ms" }}
            className="pixel-panel-dark pixel-panel-3d group relative flex flex-col overflow-hidden p-5 transition-transform duration-150 hover:-translate-y-1 motion-reduce:transform-none sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="banner banner-red text-[0.6rem]">
                {t.landing.featuredBossLabel}
              </span>
              <PixelSprite
                name="skull"
                size={58}
                className="opacity-90 transition-transform duration-150 group-hover:-translate-y-1 motion-reduce:transform-none"
              />
            </div>

            <div className="mt-6 flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center border-2 border-pixel-shadow bg-[#1d130d] text-gold shadow-pixel-sm transition-transform duration-150 group-hover:-rotate-6 motion-reduce:transform-none">
                <Swords className="size-5" aria-hidden />
              </span>
              <h3 className="font-heading text-xl text-foreground sm:text-2xl">
                {t.landing.feature2Title}
              </h3>
            </div>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {t.landing.feature2Desc}
            </p>

            <div
              aria-hidden
              className="mt-6 border-2 border-pixel-shadow bg-wood-dark p-3"
            >
              <div className="flex items-center justify-between gap-2 font-heading text-[0.55rem] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 text-hp-bright">
                  <PixelSprite name="skull" size={14} />
                  {t.landing.previewBoss}
                </span>
                <span>{t.landing.previewBossText}</span>
              </div>
              <div className="hp-track mt-2 h-3.5">
                <div className="hp-fill" style={{ width: "46%" }} />
              </div>
              <div className="mt-2 flex items-center justify-between font-heading text-[0.55rem] text-muted-foreground">
                <span>{t.landing.sampleLabel}</span>
                <span>{t.landing.previewXpGain}</span>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <Link
                href="/demo"
                className="group/link inline-flex items-center gap-2 border-2 border-pixel-shadow bg-gold px-3 py-2 font-heading text-[0.65rem] tracking-wider text-[#2a1d16] uppercase shadow-pixel-sm transition-[background-color,box-shadow] duration-150 hover:bg-gold-bright hover:shadow-pixel"
              >
                {t.landing.ctaSecondary}
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover/link:translate-x-1 motion-reduce:transform-none"
                  aria-hidden
                />
              </Link>
            </div>
          </article>

          <div className="grid content-start gap-5 sm:grid-cols-2">
            {secondaryFeatures.map((feature, index) => (
              <article
                key={feature.title}
                data-reveal
                style={{ animationDelay: `${100 + index * 55}ms` }}
                className="pixel-panel group flex flex-col p-5 transition-[transform,border-color] duration-150 hover:-translate-y-1 hover:border-gold/70 motion-reduce:transform-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-10 place-items-center border-2 border-pixel-shadow bg-parchment-ink text-parchment shadow-pixel-sm transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:-rotate-3 motion-reduce:transform-none">
                    <feature.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-number text-xs font-bold text-parchment-muted">
                    {feature.index}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-base text-parchment-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-parchment-muted">
                  {feature.desc}
                </p>
              </article>
            ))}
          </div>
        </div>

        <article
          data-reveal
          style={{ animationDelay: "80ms" }}
          className="pixel-panel-teal pixel-panel-3d group relative mt-5 flex flex-col items-start gap-5 overflow-hidden p-5 transition-transform duration-150 hover:-translate-y-1 motion-reduce:transform-none sm:flex-row sm:items-center sm:p-6"
        >
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 font-heading text-lg">
              <Egg
                className="size-4 transition-transform duration-150 group-hover:-rotate-6 motion-reduce:transform-none"
                aria-hidden
              />
              {t.landing.feature6Title}
            </h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed">
              {t.landing.feature6Desc}
            </p>
          </div>
          <div aria-hidden className="flex shrink-0 items-center gap-3">
            <PixelSprite
              name="slime"
              size={54}
              className="transition-transform duration-150 group-hover:-translate-y-1 motion-reduce:transform-none"
            />
            <span className="h-10 border-l-2 border-dashed border-white/35" />
            <PixelSprite
              name="coin"
              size={34}
              className="transition-transform duration-150 group-hover:rotate-12 motion-reduce:transform-none"
            />
          </div>
        </article>
      </div>
    </section>
  );
}
