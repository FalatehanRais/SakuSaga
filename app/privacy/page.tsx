import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pages.privacyTitle, description: t.pages.privacySubtitle };
}

export default async function PrivacyPage() {
  const { t } = await getI18n();

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        {t.pages.privacyBack}
      </Link>

      <header className="mt-6">
        <h1 className="font-heading text-2xl text-gold">
          {t.pages.privacyTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t.pages.privacySubtitle}
        </p>
        <p className="mt-1 text-[0.65rem] text-muted-foreground/70">
          {t.pages.privacyUpdated}
        </p>
      </header>

      <div className="mt-6 space-y-4">
        {t.pages.privacySections.map((section) => (
          <section key={section.title} className="pixel-panel p-4 sm:p-5">
            <h2 className="font-heading text-sm text-parchment-ink">
              {section.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-parchment-muted">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </main>
  );
}
