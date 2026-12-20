import { format, parseISO } from "date-fns";
import { enUS, id as idLocale } from "date-fns/locale";

import { intlLocale, type Locale } from "@/lib/i18n/config";

const dateLocales = { id: idLocale, en: enUS };

export function formatCurrency(
  amount: number,
  locale: Locale,
  options: { compact?: boolean; signed?: boolean } = {},
) {
  const formatter = new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
    notation: options.compact ? "compact" : "standard",
    signDisplay: options.signed ? "exceptZero" : "auto",
  });

  return formatter.format(amount);
}

export function formatNumber(amount: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale[locale]).format(amount);
}

/** Compact currency without symbol, e.g. 550000 -> "550RB" (id) / "550K" (en). */
export function formatCurrencyCompact(
  amount: number,
  locale: Locale,
): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return (abs / 1_000_000_000).toFixed(abs % 1_000_000_000 === 0 ? 0 : 1).replace(/\.0$/, "") + (locale === "id" ? "M" : "B");
  }
  if (abs >= 1_000_000) {
    return (abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1).replace(/\.0$/, "") + (locale === "id" ? "JT" : "M");
  }
  if (abs >= 1_000) {
    return (abs / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1).replace(/\.0$/, "") + (locale === "id" ? "RB" : "K");
  }
  return String(abs);
}

export function formatPercent(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(
  value: string | Date,
  locale: Locale,
  pattern = "d MMM yyyy",
) {
  const date = typeof value === "string" ? parseISO(value) : value;
  return format(date, pattern, { locale: dateLocales[locale] });
}

export function formatShortDate(value: string | Date, locale: Locale) {
  const date = typeof value === "string" ? parseISO(value) : value;
  return format(date, "d MMM", { locale: dateLocales[locale] });
}

export function localized(
  value: { id: string; en: string },
  locale: Locale,
) {
  return value[locale];
}

/** Two-letter avatar initials, e.g. "Thanaries" -> "TH", "Arka Wijaya" -> "AW". */
export function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) {
    return words[0]!.slice(0, 2).toUpperCase();
  }
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
}
