"use client";

import { Languages } from "lucide-react";
import { useTransition } from "react";

import { setLocaleAction } from "@/app/actions/locale";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  locale,
  labels,
  className,
}: {
  locale: Locale;
  labels: {
    toEnglish: string;
    toIndonesian: string;
  };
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
        "pixel-chip group min-h-8 cursor-pointer px-2 transition-colors duration-150 hover:border-gold hover:text-gold active:translate-y-px disabled:cursor-wait disabled:opacity-60 sm:px-2.5",
        className,
      )}
      aria-label={
        nextLocale === "en" ? labels.toEnglish : labels.toIndonesian
      }
      title={nextLocale === "en" ? labels.toEnglish : labels.toIndonesian}
    >
      <Languages
        className="size-3.5 transition-transform duration-150 group-hover:-rotate-6 motion-reduce:transform-none"
        aria-hidden
      />
      <span>{locale.toUpperCase()}</span>
      <span aria-hidden className="hidden text-muted-foreground sm:inline">
        /
      </span>
      <span aria-hidden className="hidden text-muted-foreground sm:inline">
        {nextLocale.toUpperCase()}
      </span>
    </button>
  );
}
