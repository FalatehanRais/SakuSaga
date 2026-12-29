import { AdventureScroll } from "@/components/landing/adventure-scroll";
import { CtaBanner } from "@/components/landing/cta-banner";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingMotion } from "@/components/landing/landing-motion";
import { Mechanics } from "@/components/landing/mechanics";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteIntro } from "@/components/landing/site-intro";
import { getI18n } from "@/lib/i18n/server";

export default async function HomePage() {
  const { locale, t } = await getI18n();

  return (
    <div
      data-landing-root
      className="flex min-h-screen flex-col overflow-x-clip"
    >
      <LandingMotion />
      <SiteIntro
        appName={t.common.appName}
        tagline={t.common.tagline}
        loadingLabel={t.common.loading}
        skipLabel={t.common.skipIntro}
      />
      <SiteHeader t={t} locale={locale} />
      <main id="main" className="flex-1">
        <Hero t={t} />
        <FeatureGrid t={t} />
        <HowItWorks t={t} />
        <Mechanics t={t} />
        <AdventureScroll t={t} />
        <CtaBanner t={t} />
      </main>
      <SiteFooter t={t} />
    </div>
  );
}
