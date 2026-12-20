import { cookies } from "next/headers";

import {
  localeCookieName,
  resolveLocale,
  type Locale,
} from "./config";
import { getDictionary } from "./index";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return resolveLocale(store.get(localeCookieName)?.value);
}

export async function getI18n(): Promise<{
  locale: Locale;
  t: ReturnType<typeof getDictionary>;
}> {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale) };
}
