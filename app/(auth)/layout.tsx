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
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div
        aria-hidden
        className="pixel-grid-bg absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_72%)]"
      />
      <div
        aria-hidden
        className="absolute top-1/3 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
      />

      <header className="relative z-10 border-b-2 border-pixel-shadow bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label={t.common.appName}>
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <LanguageToggle locale={locale} />
            <Link
              href="/"
              className="font-heading text-[0.65rem] tracking-wider text-muted-foreground uppercase hover:text-gold"
            >
              {t.auth.backHome}
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="relative z-10 flex flex-1 items-center justify-center px-4 py-12"
      >
        <PixelSprite
          name="coin"
          size={30}
          className="absolute top-16 left-[12%] hidden animate-float opacity-70 lg:block"
        />
        <PixelSprite
          name="star"
          size={24}
          className="absolute right-[14%] bottom-24 hidden animate-float-slow opacity-60 lg:block"
        />
        <PixelSprite
          name="potion"
          size={34}
          className="absolute top-28 right-[18%] hidden -rotate-6 opacity-50 lg:block"
        />
        {children}
      </main>

      <footer className="relative z-10 border-t-2 border-pixel-shadow py-4 text-center text-xs text-muted-foreground">
        {t.footer.rights} · {t.footer.disclaimer}
      </footer>
    </div>
  );
}
