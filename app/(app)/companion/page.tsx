import type { Metadata } from "next";
import { ArrowRight, Crown, Lamp, Shirt } from "lucide-react";
import Link from "next/link";

import { BuyItemButton } from "@/components/companion/buy-item-button";
import { FeedButton } from "@/components/pixel/feed-button";
import { PageHeader } from "@/components/page-header";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import { getOwnedCompanionItems } from "@/lib/data/companion";
import { getViewer } from "@/lib/data/profile";
import { formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { CompanionItemId } from "@/lib/companion";
import { COMPANION_ITEMS } from "@/lib/companion";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Companion } from "@/lib/types/finance";

function CompanionStats({
  companion,
  t,
  locale,
}: {
  companion: Companion;
  t: Dictionary;
  locale: Locale;
}) {
  const stats = [
    { label: t.pages.companionMood, value: companion.mood, bar: "bg-gold" },
    { label: t.pages.companionEnergy, value: companion.energy, bar: "bg-xp" },
    { label: t.pages.companionBond, value: companion.bond, bar: "bg-[#c9a7e8]" },
  ];

  return (
    <div className="grid w-full gap-2">
      {stats.map((stat) => (
        <div key={stat.label}>
          <div className="flex items-center justify-between text-[0.65rem] text-white/75">
            <span>{stat.label}</span>
            <span>
              {formatNumber(stat.value, locale)} / 100
            </span>
          </div>
          <div className="mt-1 h-2.5 border-2 border-pixel-shadow bg-black/30">
            <div
              className={`h-full ${stat.bar}`}
              style={{ width: `${stat.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.companionTitle };
}

export default async function CompanionPage() {
  const { locale, t } = await getI18n();
  const [{ player, companion }, ownedItems] = await Promise.all([
    getViewer(),
    getOwnedCompanionItems(),
  ]);

  const shopItems: Array<{
    id: CompanionItemId;
    name: string;
    price: number;
    owned: boolean;
    icon: typeof Crown;
  }> = [
    {
      id: "crown",
      name: t.pages.companionItem1,
      price: COMPANION_ITEMS.crown,
      owned: ownedItems.includes("crown"),
      icon: Crown,
    },
    {
      id: "shirt",
      name: t.pages.companionItem2,
      price: COMPANION_ITEMS.shirt,
      owned: ownedItems.includes("shirt"),
      icon: Shirt,
    },
    {
      id: "lamp",
      name: t.pages.companionItem3,
      price: COMPANION_ITEMS.lamp,
      owned: ownedItems.includes("lamp"),
      icon: Lamp,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        meta={`${t.common.level} ${companion.level}`}
        title={t.pages.companionTitle}
        description={t.pages.companionSubtitle}
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="pixel-panel-teal relative overflow-hidden p-5 sm:p-7">
          <PixelSprite
            name="star"
            size={22}
            className="absolute top-4 right-5 animate-float-slow opacity-50"
          />
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <div className="relative shrink-0 border-3 border-pixel-shadow bg-[#1e3330] p-6 shadow-pixel-lg">
              <PixelSprite name="slime" size={130} className="animate-bob" />
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 border-2 border-pixel-shadow bg-gold px-2.5 py-1 font-number text-[0.9rem] leading-none font-bold whitespace-nowrap text-[#2a1d16]">
                LV {companion.level}
              </span>
            </div>

            <div className="w-full min-w-0">
              <h2 className="text-2xl">{companion.name}</h2>
              <p className="mt-1 text-sm text-white/80">
                {t.dashboard.companionMood}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                {t.dashboard.companionLine}
              </p>

              <div className="mt-4">
                <CompanionStats companion={companion} t={t} locale={locale} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <FeedButton t={t} />
                <span className="text-[0.6rem] text-white/60">
                  {t.pages.companionFeedDesc}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-5">
          <section className="pixel-panel p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading text-sm text-parchment-ink">
                  {t.pages.companionShop}
                </h3>
                <p className="mt-1 text-xs text-parchment-muted">
                  {t.pages.companionShopDesc}
                </p>
              </div>
              <span className="pixel-chip text-[0.5rem]">
                <PixelSprite name="coin" size={12} />
                {formatNumber(player.gold, locale)}
              </span>
            </div>

            <ul className="mt-4 space-y-2.5">
              {shopItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 border-2 border-parchment-ink/25 bg-parchment-ink/5 p-2.5"
                >
                  <span className="grid size-9 shrink-0 place-items-center border-2 border-pixel-shadow bg-parchment-ink text-parchment">
                    <item.icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-[0.65rem] text-parchment-ink">
                      {item.name}
                    </p>
                    <p className="text-[0.6rem] text-parchment-muted">
                      {formatNumber(item.price, locale)} G
                    </p>
                  </div>
                  {item.owned ? (
                    <span className="border border-[#4f6b2a]/40 bg-success/20 px-1.5 py-0.5 font-heading text-[0.5rem] text-[#3f5f1d] uppercase">
                      {t.pages.companionOwned}
                    </span>
                  ) : (
                    <BuyItemButton itemId={item.id} t={t} />
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="pixel-panel-dark p-4">
            <h3 className="font-heading text-xs text-gold uppercase">
              {t.pages.achievementsTitle}
            </h3>
            <p className="mt-2 text-xs text-muted-foreground">
              {t.pages.achievementsSubtitle}
            </p>
            <Button asChild variant="ghost" size="sm" className="mt-2 px-0">
              <Link href="/achievements">
                {t.common.viewAll}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
