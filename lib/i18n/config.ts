export const locales = ["id", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "id";
export const localeCookieName = "sakusaga_locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "id" || value === "en";
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export const localeLabels: Record<Locale, string> = {
  id: "ID",
  en: "EN",
};

export const intlLocale: Record<Locale, string> = {
  id: "id-ID",
  en: "en-US",
};
