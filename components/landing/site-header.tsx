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
  return (
    <header className="sticky top-0 z-40 border-b-2 border-pixel-shadow bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="rounded-sm focus-visible:outline-gold"
          aria-label={t.common.appName}
        >
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <a
            href="#features"
            className="px-3 py-2 font-heading text-[0.72rem] tracking-wider text-muted-foreground uppercase transition-colors hover:text-gold"
          >
            {t.landing.navFeatures}
          </a>
          <a
            href="#how"
            className="px-3 py-2 font-heading text-[0.72rem] tracking-wider text-muted-foreground uppercase transition-colors hover:text-gold"
          >
            {t.landing.navHow}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle locale={locale} className="hidden sm:inline-flex" />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">{t.common.login}</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register">{t.landing.ctaPrimary}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
