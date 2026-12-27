import type { Metadata } from "next";
import { Flame, Sparkles } from "lucide-react";

import { QuestList } from "@/components/dashboard/quest-list";
import { PageHeader } from "@/components/page-header";
import { getQuests } from "@/lib/data/quests";
import { getViewer } from "@/lib/data/profile";
import { formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.questsTitle };
}

export default async function QuestsPage() {
  const { locale, t } = await getI18n();
  const [{ player }, quests] = await Promise.all([getViewer(), getQuests()]);
  const daily = quests.filter((quest) => quest.type === "daily");
  const weekly = quests.filter((quest) => quest.type === "weekly");
  const totalXp = quests.reduce((sum, quest) => sum + quest.rewardXp, 0);
  const totalGold = quests.reduce((sum, quest) => sum + quest.rewardGold, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        meta={t.pages.questsSeason}
        title={t.pages.questsTitle}
        description={t.pages.questsSubtitle}
      />

      <section className="pixel-panel-dark flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center border-2 border-pixel-shadow bg-gold text-[#2a1d16]">
            <Sparkles className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-heading text-xs text-gold">
              {t.pages.questsSeason}
            </p>
            <p className="text-[0.65rem] text-muted-foreground">
              {t.pages.questsSubtitle}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="pixel-chip">
            {formatNumber(quests.length, locale)} {t.pages.questsUnit}
          </span>
          <span className="pixel-chip text-xp">
            +{formatNumber(totalXp, locale)} XP
          </span>
          <span className="pixel-chip text-gold">
            +{formatNumber(totalGold, locale)} G
          </span>
          <span className="pixel-chip text-hp-bright">
            <Flame className="size-3" aria-hidden /> {player.streak}
          </span>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <QuestList
          quests={daily}
          t={t}
          locale={locale}
          title={t.pages.questsDailyTitle}
          subtitle={t.pages.questsSubtitle}
        />
        <QuestList
          quests={weekly}
          t={t}
          locale={locale}
          title={t.pages.questsWeeklyTitle}
          subtitle={t.pages.questsSubtitle}
        />
      </div>
    </div>
  );
}
