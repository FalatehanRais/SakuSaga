import { Sparkles } from "lucide-react";
import Link from "next/link";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

export function CtaBanner({ t }: { t: Dictionary }) {
  return (
    <section className="pb-20 sm:pb-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="pixel-panel relative overflow-hidden px-6 py-12 text-center sm:px-12 sm:py-16">
          <PixelSprite
            name="coin"
            size={40}
            className="absolute top-6 left-6 animate-float opacity-90 sm:top-8 sm:left-10"
          />
          <PixelSprite
            name="star"
            size={30}
            className="absolute top-8 right-8 animate-float-slow opacity-80 sm:right-14"
          />
          <PixelSprite
            name="chest"
            size={54}
            className="absolute -bottom-1 left-1/2 hidden -translate-x-1/2 opacity-20 sm:block"
          />

          <span className="banner banner-red relative z-10 text-[0.65rem]">
            Season 01
          </span>
          <h2 className="relative z-10 mx-auto mt-6 max-w-2xl text-3xl leading-tight text-parchment-ink sm:text-4xl">
            {t.landing.ctaTitle}
          </h2>
          <p className="relative z-10 mx-auto mt-4 max-w-xl text-parchment-muted">
            {t.landing.ctaSubtitle}
          </p>
          <div className="relative z-10 mt-8 flex justify-center">
            <Button asChild size="lg">
              <Link href="/register">
                <Sparkles aria-hidden />
                {t.landing.ctaButton}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
