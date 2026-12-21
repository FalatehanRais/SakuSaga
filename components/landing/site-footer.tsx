import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import type { Dictionary } from "@/lib/i18n";

export function SiteFooter({ t }: { t: Dictionary }) {
  return (
    <footer className="border-t-3 border-pixel-shadow bg-wood-dark">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {t.common.tagline}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t.landing.footerNote}
          </p>
        </div>

        <nav aria-label={t.nav.main}>
          <h2 className="font-heading text-xs tracking-[0.18em] text-gold uppercase">
            {t.nav.main}
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link
                href="/register"
                className="inline-block text-muted-foreground transition-[color,transform] duration-150 hover:translate-x-0.5 hover:text-foreground motion-reduce:transform-none"
              >
                {t.common.register}
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="inline-block text-muted-foreground transition-[color,transform] duration-150 hover:translate-x-0.5 hover:text-foreground motion-reduce:transform-none"
              >
                {t.common.login}
              </Link>
            </li>
            <li>
              <Link
                href="/demo"
                className="inline-block text-muted-foreground transition-[color,transform] duration-150 hover:translate-x-0.5 hover:text-foreground motion-reduce:transform-none"
              >
                {t.common.demoButton}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-heading text-xs tracking-[0.18em] text-gold uppercase">
            {t.nav.game}
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>{t.landing.feature2Title}</li>
            <li>{t.landing.feature3Title}</li>
            <li>{t.landing.feature6Title}</li>
          </ul>
        </div>
      </div>

      <div className="border-t-2 border-pixel-shadow">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {t.footer.rights} · {t.footer.disclaimer}
          </p>
          <p>
            <Link
              href="/privacy"
              className="inline-block underline decoration-dotted underline-offset-2 transition-[color,transform] duration-150 hover:translate-x-0.5 hover:text-foreground motion-reduce:transform-none"
            >
              {t.pages.privacyTitle}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
