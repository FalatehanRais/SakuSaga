import type { Metadata } from "next";

import { AuthPanel } from "@/components/auth/auth-panel";
import { getI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.registerTitle };
}

export default async function RegisterPage() {
  const { t } = await getI18n();
  return <AuthPanel mode="register" t={t} configured={isSupabaseConfigured} />;
}
