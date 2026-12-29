import {
  Egg,
  Gamepad2,
  HandCoins,
  PenLine,
  ScrollText,
  Swords,
  Target,
  TrendingUp,
} from "lucide-react";

import { PixelSprite, type SpriteName } from "@/components/pixel/pixel-sprite";
import { SectionHeading } from "@/components/section-heading";
import type { Dictionary } from "@/lib/i18n";

type ShowcaseCard = {
  index: string;
  icon: typeof ScrollText;
  sprite: SpriteName;
  title: string;
  desc: string;
  meter: number;
};

export function AdventureScroll({ t }: { t: Dictionary }) {
  const cards: ShowcaseCard[] = [
    {
      index: "01",
      icon: ScrollText,
      sprite: "coin",
      title: t.landing.feature1Title,
      desc: t.landing.feature1Desc,
      meter: 68,
    },
    {
      index: "02",
      icon: Swords,
      sprite: "skull",
      title: t.landing.feature2Title,
      desc: t.landing.feature2Desc,
      meter: 46,
    },
    {
      index: "03",
      icon: Target,
      sprite: "star",
      title: t.landing.feature3Title,
      desc: t.landing.feature3Desc,
      meter: 58,
    },
    {
      index: "04",
      icon: TrendingUp,
      sprite: "chest",
      title: t.landing.feature4Title,
      desc: t.landing.feature4Desc,
      meter: 74,
    },
    {
      index: "05",
      icon: HandCoins,
      sprite: "slime",
      title: t.landing.feature5Title,
      desc: t.landing.feature5Desc,
      meter: 40,
    },
    {
      index: "06",
      icon: Egg,
      sprite: "slime",
      title: t.landing.feature6Title,
      desc: t.landing.feature6Desc,
      meter: 84,
    },
    {
      index: "07",
      icon: PenLine,
      sprite: "coin",
      title: t.landing.step1Title,
      desc: t.landing.step1Desc,
      meter: 56,
    },
    {
      index: "08",
      icon: Gamepad2,
      sprite: "skull",
      title: t.landing.step2Title,
      desc: t.landing.step2Desc,
      meter: 72,
    },
    {
      index: "09",
      icon: TrendingUp,
      sprite: "star",
      title: t.landing.step3Title,
      desc: t.landing.step3Desc,
      meter: 92,
    },
  ];
  const lastIndex = String(cards.length).padStart(2, "0");

  return (
    <section
      data-adventure-scroll
      className="adventure-section relative overflow-hidden border-b-2 border-pixel-shadow bg-wood-dark/40 py-20 sm:py-24"
    >
      <div
        aria-hidden
        className="pixel-grid-bg absolute inset-0 opacity-20 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]"
      />

      <div
        data-reveal
        className="relative mx-auto w-full max-w-6xl px-4 sm:px-6"
      >
        <SectionHeading
          align="left"
          eyebrow={t.landing.showcaseEyebrow}
          title={t.landing.showcaseTitle}
          description={t.landing.showcaseSubtitle}
        />
      </div>

      <div
        data-adventure-viewport
        className="adventure-viewport no-scrollbar relative mx-auto mt-10 w-full max-w-[1800px]"
      >
        <ul
          data-adventure-track
          className="adventure-track flex w-max gap-5 px-4 pb-3 sm:px-6"
        >
          {cards.map((card) => (
            <li
              key={card.title}
              data-adventure-card
              className="adventure-card pixel-panel flex w-[78vw] max-w-[340px] shrink-0 flex-col p-5 sm:w-[340px] lg:w-[380px]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 shrink-0 place-items-center border-2 border-pixel-shadow bg-wood-dark text-gold shadow-pixel-sm">
                  <card.icon className="size-5" aria-hidden />
                </span>
                <span className="font-number text-xs font-bold text-parchment-muted">
                  {card.index}
                </span>
              </div>

              <h3 className="mt-5 font-heading text-lg text-parchment-ink sm:text-xl">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-parchment-muted">
                {card.desc}
              </p>

              <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                <div className="min-w-0 flex-1" aria-hidden>
                  <div className="xp-track h-2.5">
                    <div
                      className="xp-fill"
                      style={{ width: `${card.meter}%` }}
                    />
                  </div>
                  <p className="mt-1.5 font-heading text-[0.55rem] tracking-[0.14em] text-parchment-muted uppercase">
                    {card.index} / {lastIndex}
                  </p>
                </div>
                <PixelSprite name={card.sprite} size={40} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mx-auto mt-4 flex w-full max-w-6xl flex-col gap-2.5 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="font-number text-xs font-bold text-parchment-muted">
            01
          </span>
          <div
            data-adventure-rail
            className="relative h-7 flex-1 border-2 border-pixel-shadow bg-wood-dark shadow-pixel-sm"
          >
            <div
              data-adventure-progress
              aria-hidden
              className="absolute inset-0 origin-left bg-gold/25"
              style={{ transform: "scaleX(0)" }}
            />
            <div
              data-adventure-knob
              aria-hidden
              className="absolute inset-y-0 left-0 w-11 cursor-grab touch-none border-r-2 border-pixel-shadow bg-gold active:cursor-grabbing"
            >
              <span className="grid h-full place-items-center font-heading text-[0.6rem] text-[#2a1d16]">
                ↔
              </span>
            </div>
          </div>
          <span className="font-number text-xs font-bold text-parchment-muted">
            {lastIndex}
          </span>
        </div>
        <p className="text-center font-heading text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase">
          {t.landing.showcaseHint}
        </p>
      </div>
    </section>
  );
}
