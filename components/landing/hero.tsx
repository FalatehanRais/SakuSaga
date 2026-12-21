import { Check, Gamepad2, Sparkles, TrendingUp } from "lucide-react";
import Link from "next/link";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

export function Hero({ t }: { t: Dictionary }) {
  const facts = [
    [t.landing.fact1Value, t.landing.fact1Label],
    [t.landing.fact2Value, t.landing.fact2Label],
    [t.landing.fact3Value, t.landing.fact3Label],
  ];

  return (
    <section className="relative overflow-hidden border-b-2 border-pixel-shadow">
      <div
        aria-hidden
        className="pixel-grid-bg absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:pt-16 lg:pb-24">
        <div className="flex min-w-0 flex-col items-start">
          <span className="pixel-chip hero-rise mb-6">
            <span aria-hidden className="size-2 bg-success" />
            {t.landing.badge}
          </span>

          <h1
            className="hero-rise text-[clamp(1.95rem,9.5vw,2.6rem)] leading-[1.04] font-bold tracking-tight text-balance sm:text-6xl xl:text-7xl"
            style={{ animationDelay: "50ms" }}
          >
            <span className="block text-foreground">{t.landing.titleLine1}</span>
            <span className="block text-gold text-pixel-shadow">
              {t.landing.titleLine2}
            </span>
          </h1>

          <p
            className="mt-6 max-w-xl hero-rise text-base text-pretty text-muted-foreground sm:text-lg"
            style={{ animationDelay: "100ms" }}
          >
            {t.landing.subtitle}
          </p>

          <div
            className="mt-8 flex hero-rise flex-wrap items-center gap-3"
            style={{ animationDelay: "150ms" }}
          >
            <Button asChild size="lg" className="group">
              <Link href="/register">
                <Sparkles
                  className="transition-transform duration-150 group-hover:rotate-12 motion-reduce:transform-none"
                  aria-hidden
                />
                {t.landing.ctaPrimary}
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="group">
              <Link href="/demo">
                <Gamepad2
                  className="transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden
                />
                {t.landing.ctaSecondary}
              </Link>
            </Button>
          </div>

          <dl
            className="mt-10 grid w-full max-w-xl hero-rise gap-2 sm:grid-cols-3 sm:gap-4"
            style={{ animationDelay: "200ms" }}
          >
            {facts.map(([value, label]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-3 border-2 border-pixel-shadow bg-wood-dark px-3 py-2 shadow-pixel-sm transition-colors duration-150 hover:border-gold/70 sm:block sm:border-0 sm:border-l-2 sm:border-pixel-shadow sm:bg-transparent sm:px-0 sm:py-0 sm:pl-4 sm:shadow-none sm:hover:border-gold/70"
              >
                <dt className="font-number text-[1rem] leading-none font-bold text-gold sm:text-[1.4rem]">
                  {value}
                </dt>
                <dd className="text-xs leading-snug text-muted-foreground sm:mt-1.5">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          className="ambient-host hero-rise mx-auto w-full min-w-0 max-w-[480px]"
          style={{ animationDelay: "120ms" }}
        >
          <figure className="relative w-full lg:[transform:perspective(1200px)_rotateY(-5deg)_rotateX(2deg)]">
          <figcaption className="pixel-chip absolute -top-3 right-3 z-20 border-gold text-gold shadow-pixel-sm">
            {t.landing.sampleLabel}
          </figcaption>

          <div
            aria-hidden
            className="absolute -inset-5 -z-10 rotate-2 border-2 border-gold/20 bg-wood/35"
          />

          <div className="pixel-panel-dark pixel-panel-3d scanlines group relative p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 border-b-2 border-black/40 pb-2">
              <span className="font-heading text-[0.6rem] tracking-[0.18em] text-gold uppercase">
                {t.landing.previewTitle}
              </span>
              <span className="pixel-chip text-[0.6rem]">
                {t.landing.previewLevel}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="border-2 border-pixel-shadow bg-[#263a22] p-1.5 shadow-pixel-sm transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transform-none">
                <PixelSprite name="slime" size={44} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-xs tracking-wider">
                    {t.landing.previewHeroName}
                  </span>
                  <span className="inline-flex items-center gap-1 font-number text-[0.7rem] text-gold">
                    <PixelSprite
                      name="coin"
                      size={13}
                      className="transition-transform duration-150 group-hover:rotate-12 motion-reduce:transform-none"
                    />
                    {t.landing.previewCoinValue}
                  </span>
                </div>
                <div className="xp-track mt-1.5 h-2.5">
                  <div className="xp-fill" style={{ width: "68%" }} />
                </div>
                <div className="mt-1 flex justify-between font-number text-[0.6rem] text-muted-foreground">
                  <span>{t.landing.previewXpValue}</span>
                  <span>{t.landing.previewLevel}</span>
                </div>
              </div>
            </div>

            <div className="pixel-panel mt-3 p-3">
              <p className="font-heading text-[0.55rem] tracking-[0.14em] text-parchment-muted uppercase">
                {t.landing.previewBalance}
              </p>
              <p className="mt-1 font-number text-[1.55rem] leading-none font-bold text-parchment-ink">
                {t.landing.previewBalanceValue}
              </p>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="border-2 border-pixel-shadow bg-wood-dark p-2.5">
                <p className="font-heading text-[0.55rem] tracking-wider text-hp-bright uppercase">
                  {t.landing.previewBoss}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <PixelSprite name="skull" size={22} />
                  <div className="hp-track h-2.5 flex-1">
                    <div className="hp-fill" style={{ width: "46%" }} />
                  </div>
                </div>
                <p className="mt-1 text-[0.6rem] text-muted-foreground">
                  {t.landing.previewBossText}
                </p>
              </div>

              <div className="border-2 border-pixel-shadow bg-wood-dark p-2.5">
                <p className="font-heading text-[0.55rem] tracking-wider text-xp uppercase">
                  {t.landing.previewQuest}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-[0.65rem]">
                  <Check className="size-3 text-success" aria-hidden />
                  {t.landing.previewQuestText}
                </div>
                <div className="xp-track mt-2 h-2">
                  <div className="xp-fill" style={{ width: "66%" }} />
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t-2 border-black/30 pt-2 text-[0.6rem] text-[#a9c66b]">
              <TrendingUp className="size-3" aria-hidden />
              {t.landing.previewSave}
            </div>
          </div>

          <span className="pixel-panel absolute -bottom-4 -left-2 z-20 -rotate-2 px-2 py-1.5 shadow-pixel-sm sm:-left-5">
            <span className="font-number text-[0.85rem] leading-none font-bold text-parchment-ink">
              {t.landing.previewXpGain}
            </span>
          </span>

          <div
            aria-hidden
            data-ambient
            className="pointer-events-none absolute inset-0 z-20 animate-float-slow"
          >
            <PixelSprite
              name="star"
              size={26}
              className="absolute top-1/2 -left-6 opacity-85"
            />
            <PixelSprite
              name="coin"
              size={32}
              className="absolute -right-5 bottom-1/4 drop-shadow-[3px_3px_0_rgba(0,0,0,0.45)]"
            />
          </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
