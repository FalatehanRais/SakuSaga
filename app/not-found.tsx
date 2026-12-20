import Link from "next/link";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();

  return (
    <main
      id="main"
      className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center"
    >
      <div className="animate-bob">
        <PixelSprite name="skull" size={96} title={t.notFound.title} />
      </div>
      <p className="pixel-chip">404</p>
      <h1 className="text-3xl text-gold text-pixel-shadow">
        {t.notFound.title}
      </h1>
      <p className="max-w-md text-muted-foreground">{t.notFound.desc}</p>
      <Button asChild>
        <Link href="/dashboard">{t.notFound.cta}</Link>
      </Button>
    </main>
  );
}
