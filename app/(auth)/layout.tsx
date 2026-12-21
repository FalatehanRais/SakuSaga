import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { getI18n } from "@/lib/i18n/server";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, t } = await getI18n();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <div
        aria-hidden
        className="pixel-grid-bg absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_72%)]"
      />

      <header className="relative z-10 border-b-3 border-pixel-shadow bg-wood-dark">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label={t.common.appName} className="shrink-0">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <LanguageToggle
              locale={locale}
              labels={{
                toEnglish: t.common.switchToEnglish,
                toIndonesian: t.common.switchToIndonesian,
              }}
            />
            <Link
              href="/"
              aria-label={t.auth.backHome}
              title={t.auth.backHome}
              className="-m-2 inline-flex items-center gap-1.5 p-2 font-heading text-[0.65rem] tracking-wider text-muted-foreground uppercase transition-colors duration-150 hover:text-gold"
            >
              <ArrowLeft className="size-4 sm:hidden" aria-hidden />
              <span className="hidden sm:inline">{t.auth.backHome}</span>
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="relative z-10 flex flex-1 items-center justify-center px-4 py-12"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden lg:block"
        >
          <PixelSprite
            name="coin"
            size={30}
            className="absolute top-16 left-[12%] opacity-75"
          />
          <PixelSprite
            name="star"
            size={24}
            className="absolute right-[14%] bottom-24 opacity-65"
          />
          <PixelSprite
            name="potion"
            size={34}
            className="absolute top-28 right-[18%] -rotate-6 opacity-55"
          />
          <PixelSprite
            name="slime"
            size={40}
            className="absolute bottom-24 left-[16%] opacity-60"
          />
          <span className="absolute top-20 left-[20%] size-1.5 bg-gold/40" />
          <span className="absolute right-[24%] bottom-16 size-2 bg-xp/35" />
        </div>
        {children}
      </main>

      <footer className="relative z-10 border-t-3 border-pixel-shadow bg-wood-dark py-4 text-center text-xs text-muted-foreground">
        {t.footer.rights} · {t.footer.disclaimer}
      </footer>
    </div>
  );
}
