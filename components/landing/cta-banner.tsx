import { Sparkles } from "lucide-react";
import Link from "next/link";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

export function CtaBanner({ t }: { t: Dictionary }) {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div
          className="pixel-panel-dark pixel-panel-3d ambient-host group relative overflow-hidden"
          data-reveal
        >
          <div
            aria-hidden
            className="pixel-grid-bg absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_right,black,transparent_72%)]"
          />

          <div className="relative grid gap-8 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-10">
            <div className="min-w-0">
              <span className="banner banner-red text-[0.6rem]">
                {t.landing.seasonLabel}
              </span>
              <h2 className="mt-5 max-w-xl text-3xl leading-tight text-balance text-foreground text-pixel-shadow sm:text-4xl">
                {t.landing.ctaTitle}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t.landing.ctaSubtitle}
              </p>
              <div className="mt-7">
                <Button asChild size="lg" className="group/cta">
                  <Link href="/register">
                    <Sparkles
                      className="transition-transform duration-150 group-hover/cta:rotate-12 motion-reduce:transform-none"
                      aria-hidden
                    />
                    {t.landing.ctaButton}
                  </Link>
                </Button>
              </div>
            </div>

            <div
              aria-hidden
              className="relative mx-auto flex w-full max-w-[260px] items-center justify-center md:mx-0 md:justify-self-end lg:max-w-[300px]"
            >
              <div className="relative w-full">
                <div className="pixel-grid-bg absolute -inset-3 border-2 border-dashed border-gold/25" />
                <div className="pixel-panel relative z-10 flex items-center justify-center px-4 py-5 shadow-pixel-lg transition-transform duration-150 group-hover:-translate-y-1 motion-reduce:transform-none">
                  <PixelSprite
                    name="chest"
                    size={120}
                    className="pixelated"
                  />
                </div>
                <span
                  data-ambient
                  className="pointer-events-none absolute -top-5 -left-4 z-20 animate-float-slow"
                >
                  <PixelSprite
                    name="coin"
                    size={32}
                    className="drop-shadow-[3px_3px_0_rgba(0,0,0,0.45)]"
                  />
                </span>
                <PixelSprite
                  name="coin"
                  size={24}
                  className="absolute -top-3 -right-4 z-20 rotate-12 drop-shadow-[2px_2px_0_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:rotate-[24deg] motion-reduce:transform-none"
                />
                <PixelSprite
                  name="star"
                  size={28}
                  className="absolute -bottom-4 -left-2 z-20 opacity-90 drop-shadow-[2px_2px_0_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:rotate-12 motion-reduce:transform-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
