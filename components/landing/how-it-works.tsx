import { Gamepad2, PenLine, Swords, TrendingUp } from "lucide-react";
import Link from "next/link";

import { PixelSprite, type SpriteName } from "@/components/pixel/pixel-sprite";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

export function HowItWorks({ t }: { t: Dictionary }) {
  const steps: {
    icon: typeof PenLine;
    sprite: SpriteName;
    title: string;
    desc: string;
  }[] = [
    {
      icon: PenLine,
      sprite: "coin",
      title: t.landing.step1Title,
      desc: t.landing.step1Desc,
    },
    {
      icon: Swords,
      sprite: "skull",
      title: t.landing.step2Title,
      desc: t.landing.step2Desc,
    },
    {
      icon: TrendingUp,
      sprite: "star",
      title: t.landing.step3Title,
      desc: t.landing.step3Desc,
    },
  ];

  return (
    <section
      id="how"
      className="border-b-2 border-pixel-shadow bg-wood-dark/60 py-20 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
        <div className="lg:sticky lg:top-24">
          <div data-reveal>
            <SectionHeading
              align="left"
              eyebrow={t.landing.howEyebrow}
              title={t.landing.howTitle}
              description={t.landing.howSubtitle}
            />
            <div className="mt-6">
              <Button asChild variant="secondary">
                <Link href="/demo">
                  <Gamepad2 aria-hidden />
                  {t.landing.ctaSecondary}
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <ol
          data-reveal
          style={{ animationDelay: "80ms" }}
          className="pixel-panel-dark pixel-panel-3d relative overflow-hidden p-3 sm:p-5"
        >
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="group relative grid grid-cols-[auto_1fr] gap-4 border-b-2 border-dashed border-gold/20 px-1 py-5 last:border-b-0 sm:gap-5 sm:px-3 sm:py-6"
            >
              <div className="relative">
                <span className="grid size-11 place-items-center border-2 border-pixel-shadow bg-gold text-[#2a1d16] shadow-pixel-sm transition-[transform,box-shadow] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-pixel motion-reduce:transform-none sm:size-12">
                  <step.icon className="size-5" aria-hidden />
                </span>
                {index < steps.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute top-12 left-1/2 hidden h-[calc(100%+1.5rem)] -translate-x-1/2 border-l-2 border-dashed border-gold/30 sm:block"
                  />
                ) : null}
              </div>

              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-number text-[0.7rem] font-bold text-gold">
                    0{index + 1}
                  </p>
                  <h3 className="mt-1 font-heading text-lg text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
                <PixelSprite
                  name={step.sprite}
                  size={34}
                  className="mt-1 shrink-0 opacity-90 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:rotate-6 motion-reduce:transform-none"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
