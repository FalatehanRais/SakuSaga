"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import {
  localeCookieName,
  resolveLocale,
  type Locale,
} from "@/lib/i18n/config";

export async function setLocaleAction(locale: Locale) {
  const value = resolveLocale(locale);
  const store = await cookies();

  store.set(localeCookieName, value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  revalidatePath("/", "layout");
}
