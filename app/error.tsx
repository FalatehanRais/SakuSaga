"use client";

import { Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // The root layout sets <html lang>, so the boundary can follow the locale
  // without a server round-trip.
  const [locale, setLocale] = useState<Locale>("id");

  useEffect(() => {
    setLocale(document.documentElement.lang === "en" ? "en" : "id");
  }, []);

  const t = getDictionary(locale);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="pixel-panel w-full max-w-lg px-6 py-10 text-center">
        <h1 className="text-2xl text-parchment-ink">{t.errorPage.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-parchment-muted">
          {t.errorPage.description}
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button type="button" onClick={reset}>
            <RotateCcw aria-hidden />
            {t.errorPage.retry}
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">
              <Home aria-hidden />
              {t.errorPage.home}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
