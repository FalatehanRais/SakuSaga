import { defaultLocale, type Locale } from "./config";
import { en } from "./en";
import { id, type Dictionary } from "./id";

export const dictionaries: Record<Locale, Dictionary> = { id, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

export type { Dictionary };
