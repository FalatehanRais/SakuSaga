import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

export function SiteHeader({
  t,
  locale,
}: {
  t: Dictionary;
  locale: Locale;
}) {
  const navLink =
    "relative px-3 py-2 font-heading text-[0.72rem] tracking-wider text-muted-foreground uppercase transition-colors duration-150 hover:text-gold focus-visible:text-gold after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:bg-gold after:opacity-0 after:transition-opacity after:duration-150 hover:after:opacity-100";

  return (
    <header className="site-header-drop sticky top-0 z-40 border-b-3 border-pixel-shadow bg-wood-dark shadow-[0_3px_0_0_rgba(0,0,0,0.28)]">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-sm focus-visible:outline-gold"
          aria-label={t.common.appName}
        >
          <Logo className="hidden sm:inline-flex" />
          <Logo compact className="sm:hidden" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label={t.nav.main}>
          <a href="#features" className={navLink}>
            {t.landing.navFeatures}
          </a>
          <a href="#how" className={navLink}>
            {t.landing.navHow}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle
            locale={locale}
            labels={{
              toEnglish: t.common.switchToEnglish,
              toIndonesian: t.common.switchToIndonesian,
            }}
          />
          <Button asChild variant="ghost" size="sm" className="inline-flex">
            <Link href="/login">{t.common.login}</Link>
          </Button>
          <Button asChild size="sm" className="sm:hidden">
            <Link href="/register">{t.common.register}</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/register">{t.landing.ctaPrimary}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
