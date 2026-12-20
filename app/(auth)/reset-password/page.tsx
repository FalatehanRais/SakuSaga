import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { getI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.resetTitle };
}

export default async function ResetPasswordPage() {
  const { t } = await getI18n();

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // No recovery session: the link expired or was already used.
    if (!user) {
      redirect("/forgot-password");
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="pixel-panel relative px-6 pt-10 pb-6 sm:px-8 sm:pb-8">
        <div className="mt-2 text-center">
          <h1 className="text-2xl text-parchment-ink">{t.auth.resetTitle}</h1>
          <p className="mt-2 text-sm text-parchment-muted">
            {t.auth.resetSubtitle}
          </p>
        </div>

        <ResetPasswordForm t={t} configured={isSupabaseConfigured} />

        <p className="mt-6 text-center text-sm text-parchment-muted">
          <Link
            href="/forgot-password"
            className="font-semibold text-parchment-ink underline decoration-2 underline-offset-3 hover:text-[#7a4a13]"
          >
            {t.auth.forgotLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
