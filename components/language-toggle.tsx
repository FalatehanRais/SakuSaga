"use client";

import { Languages } from "lucide-react";
import { useTransition } from "react";

import { setLocaleAction } from "@/app/actions/locale";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const nextLocale: Locale = locale === "id" ? "en" : "id";

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => setLocaleAction(nextLocale))}
      className={cn(
        "pixel-chip transition-colors hover:border-gold hover:text-gold disabled:opacity-60",
        className,
      )}
      aria-label={
        nextLocale === "en"
          ? "Switch language to English"
          : "Ganti bahasa ke Indonesia"
      }
      title={nextLocale === "en" ? "English" : "Bahasa Indonesia"}
    >
      <Languages className="size-3.5" aria-hidden />
      <span>{locale.toUpperCase()}</span>
      <span aria-hidden className="text-muted-foreground">
        /
      </span>
      <span aria-hidden className="opacity-45">
        {nextLocale.toUpperCase()}
      </span>
    </button>
  );
}
