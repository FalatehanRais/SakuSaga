import type { Metadata } from "next";
import Link from "next/link";
import { Database, LogOut, ShieldAlert } from "lucide-react";

import { signOut } from "@/app/(auth)/actions";
import { PageHeader } from "@/components/page-header";
import { AccountDataPanel } from "@/components/settings/account-data-panel";
import { SettingsForm } from "@/components/settings/settings-form";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/lib/data/profile";
import { isDemoMode } from "@/lib/demo";
import { getI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.settingsTitle };
}

export default async function SettingsPage() {
  const { locale, t } = await getI18n();
  const { player, email } = await getViewer();
  const configured = isSupabaseConfigured;
  const demo = !isSupabaseConfigured || (await isDemoMode());

  return (
    <div className="space-y-5">
      <PageHeader
        meta={t.nav.account}
        title={t.pages.settingsTitle}
        description={t.pages.settingsSubtitle}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <SettingsForm
          t={t}
          locale={locale}
          defaultName={player.name}
          email={email ?? ""}
        />

        <div className="space-y-5">
          {/* Developer setup hint: only relevant while no DB env is configured. */}
          {!configured ? (
            <section className="pixel-panel-dark p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-2 font-heading text-xs text-foreground">
                  <Database className="size-4 text-gold" aria-hidden />
                  {t.pages.settingsSupabaseTitle}
                </h3>
                <span className="inline-flex items-center gap-1 border border-gold/30 bg-gold/10 px-1.5 py-0.5 font-heading text-[0.5rem] uppercase text-gold">
                  <ShieldAlert className="size-3" aria-hidden />
                  {t.pages.settingsNotConnected}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {t.pages.settingsSupabaseDesc}
              </p>
              <pre className="mt-3 overflow-x-auto border-2 border-pixel-shadow bg-black/35 p-3 font-mono text-[0.6rem] leading-relaxed text-muted-foreground">
                {`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
# migration
supabase/migrations/0001_init.sql`}
              </pre>
            </section>
          ) : null}

          {demo ? (
            <section className="pixel-panel p-4">
              <h3 className="font-heading text-xs text-parchment-ink">
                {t.pages.settingsDemoTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-parchment-muted">
                {t.pages.settingsDemoDesc}
              </p>
            </section>
          ) : null}

          <section className="pixel-panel p-4">
            <h3 className="font-heading text-xs text-parchment-ink">
              {t.nav.account}
            </h3>
            <form action={signOut} className="mt-3">
              <Button type="submit" variant="outline" size="sm">
                <LogOut aria-hidden />
                {t.pages.settingsSignout}
              </Button>
            </form>
          </section>

          <AccountDataPanel t={t} demo={demo} />

          <p className="text-center text-[0.65rem] text-muted-foreground">
            <Link
              href="/privacy"
              className="underline decoration-dotted underline-offset-2 transition-colors hover:text-foreground"
            >
              {t.pages.settingsPrivacyLink}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
