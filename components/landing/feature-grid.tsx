import {
  Coins,
  Egg,
  HandCoins,
  ScrollText,
  Swords,
  Target,
} from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n";

export function FeatureGrid({ t }: { t: Dictionary }) {
  const features = [
    { icon: Coins, title: t.landing.feature1Title, desc: t.landing.feature1Desc },
    { icon: Swords, title: t.landing.feature2Title, desc: t.landing.feature2Desc },
    {
      icon: ScrollText,
      title: t.landing.feature3Title,
      desc: t.landing.feature3Desc,
    },
    { icon: Target, title: t.landing.feature4Title, desc: t.landing.feature4Desc },
    {
      icon: HandCoins,
      title: t.landing.feature5Title,
      desc: t.landing.feature5Desc,
    },
    { icon: Egg, title: t.landing.feature6Title, desc: t.landing.feature6Desc },
  ];

  return (
    <section id="features" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Fitur"
          title={t.landing.featuresTitle}
          description={t.landing.featuresSubtitle}
          className="mx-auto"
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="pixel-panel group relative overflow-hidden p-5 transition-all duration-150 hover:-translate-y-1 hover:shadow-pixel-lg"
            >
              <span
                aria-hidden
                className="absolute top-0 left-0 h-full w-1.5 bg-gold"
              />
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 place-items-center border-2 border-pixel-shadow bg-parchment-ink text-parchment shadow-pixel-sm transition-transform group-hover:-rotate-3">
                  <feature.icon className="size-5" aria-hidden />
                </span>
                <span className="font-number text-[0.9rem] leading-none font-bold text-parchment-muted">
                  0{index + 1}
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
    </section>
  );
}
