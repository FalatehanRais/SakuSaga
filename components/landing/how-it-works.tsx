import { PenLine, Swords, TrendingUp } from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n";

export function HowItWorks({ t }: { t: Dictionary }) {
  const steps = [
    { icon: PenLine, title: t.landing.step1Title, desc: t.landing.step1Desc },
    { icon: Swords, title: t.landing.step2Title, desc: t.landing.step2Desc },
    {
      icon: TrendingUp,
      title: t.landing.step3Title,
      desc: t.landing.step3Desc,
    },
  ];

  return (
    <section
      id="how"
      className="border-y-2 border-pixel-shadow bg-wood-dark/60 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Cara Main"
          title={t.landing.howTitle}
          description={t.landing.howSubtitle}
          className="mx-auto"
        />

        <div className="pixel-panel-dark relative mt-12 p-5 sm:p-8">
          <div
            aria-hidden
            className="absolute top-16 right-12 left-12 hidden border-t-2 border-dashed border-gold/30 lg:block"
          />

          <ol className="relative grid gap-5 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="pixel-panel relative flex flex-col gap-3 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center border-2 border-pixel-shadow bg-parchment-ink text-parchment">
                    <step.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-number text-3xl leading-none font-bold text-parchment-deep/80">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="font-heading text-lg text-parchment-ink">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-parchment-muted">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
