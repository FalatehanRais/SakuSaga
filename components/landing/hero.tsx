import { Check, Gamepad2, Sparkles, TrendingUp } from "lucide-react";
import Link from "next/link";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

export function Hero({ t }: { t: Dictionary }) {
  return (
    <section className="relative overflow-hidden border-b-2 border-pixel-shadow">
      <div
        aria-hidden
        className="pixel-grid-bg absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="absolute top-1/4 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pt-20">
        <div className="flex flex-col items-start">
          <span className="pixel-chip mb-6">
            <span
              aria-hidden
              className="size-2 animate-blink bg-success"
            />
            {t.landing.badge}
          </span>

          <h1 className="text-[2.6rem] leading-[0.95] font-bold tracking-tight text-balance sm:text-6xl xl:text-7xl">
            <span className="block text-foreground">{t.landing.titleLine1}</span>
            <span className="block text-gold text-pixel-shadow">
              {t.landing.titleLine2}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground">
            {t.landing.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/register">
                <Sparkles aria-hidden />
                {t.landing.ctaPrimary}
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/demo">
                <Gamepad2 aria-hidden />
                {t.landing.ctaSecondary}
              </Link>
            </Button>
          </div>

          <dl className="mt-12 grid w-full max-w-lg grid-cols-3 gap-4">
            {[
              [t.landing.stat1Value, t.landing.stat1Label],
              [t.landing.stat2Value, t.landing.stat2Label],
              [t.landing.stat3Value, t.landing.stat3Label],
            ].map(([value, label], index) => (
              <div
                key={label}
                className={
                  index === 0
                    ? "pl-0"
                    : "border-l-2 border-border pl-4"
                }
              >
                <dt className="font-number text-[1.4rem] leading-none font-bold text-gold sm:text-[1.6rem]">
                  {value}
                </dt>
                <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[460px] lg:max-w-[480px]">
          <div
            aria-hidden
            className="absolute -inset-8 -z-10 rotate-3 border-2 border-gold/15 bg-wood/40"
          />

          <div className="pixel-panel-dark scanlines relative p-3 shadow-pixel-lg lg:rotate-1">
            <div className="flex items-center justify-between gap-2 border-b-2 border-black/40 pb-2">
              <span className="font-heading text-[0.6rem] tracking-[0.18em] text-gold uppercase">
                {t.landing.previewTitle}
              </span>
              <span className="pixel-chip">{t.landing.previewLevel}</span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="border-2 border-pixel-shadow bg-[#263a22] p-1.5">
                <PixelSprite name="slime" size={44} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-xs tracking-wider">
                    ARKA
                  </span>
                  <span className="inline-flex items-center gap-1 text-[0.6rem] text-gold">
                    <PixelSprite name="coin" size={12} /> 1.240
                  </span>
                </div>
                <div className="xp-track mt-1.5 h-2.5">
                  <div className="xp-fill" style={{ width: "68%" }} />
                </div>
                <div className="mt-1 flex justify-between text-[0.55rem] text-muted-foreground">
                  <span>1.860 XP</span>
                  <span>Lv 8</span>
                </div>
              </div>
            </div>

            <div className="pixel-panel mt-3 p-3">
              <p className="font-heading text-[0.55rem] tracking-[0.14em] text-parchment-muted uppercase">
                {t.landing.previewBalance}
              </p>
              <p className="mt-1 font-number text-[1.6rem] leading-none font-bold text-parchment-ink">
                {t.landing.previewBalanceValue}
              </p>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="border-2 border-pixel-shadow bg-wood-dark p-2.5">
                <p className="font-heading text-[0.55rem] tracking-wider text-[#f08a72] uppercase">
                  {t.landing.previewBoss}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <PixelSprite name="skull" size={22} />
                  <div className="hp-track h-2.5 flex-1">
                    <div className="hp-fill" style={{ width: "46%" }} />
                  </div>
                </div>
                <p className="mt-1 text-[0.55rem] text-muted-foreground">
                  {t.landing.previewBossText}
                </p>
              </div>

              <div className="border-2 border-pixel-shadow bg-wood-dark p-2.5">
                <p className="font-heading text-[0.55rem] tracking-wider text-xp uppercase">
                  {t.landing.previewQuest}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-[0.6rem]">
                  <Check className="size-3 text-success" aria-hidden />
                  {t.landing.previewQuestText}
                </div>
                <div className="xp-track mt-2 h-2">
                  <div className="xp-fill" style={{ width: "66%" }} />
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t-2 border-black/30 pt-2 text-[0.55rem] text-success">
              <TrendingUp className="size-3" aria-hidden />
              {t.landing.previewSave}
            </div>
          </div>

          <div className="pixel-panel absolute -top-4 -right-3 rotate-3 px-2 py-1.5 shadow-pixel-sm sm:-right-6">
            <span className="font-number text-[0.9rem] leading-none font-bold text-parchment-ink">
              +120 XP
            </span>
          </div>
          <PixelSprite
            name="coin"
            size={34}
            className="absolute -bottom-5 -left-4 animate-float drop-shadow-[3px_3px_0_rgba(0,0,0,0.45)]"
          />
          <PixelSprite
            name="star"
            size={26}
            className="absolute top-1/2 -left-7 animate-float-slow opacity-80"
          />
        </div>
      </div>
    </section>
  );
}
