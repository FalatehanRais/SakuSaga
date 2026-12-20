import type { Metadata } from "next";
import Link from "next/link";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { getI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.forgotTitle };
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const { expired } = await searchParams;
  const { t } = await getI18n();

  return (
    <div className="w-full max-w-md">
      <div className="pixel-panel relative px-6 pt-10 pb-6 sm:px-8 sm:pb-8">
        <div className="mt-2 text-center">
          <h1 className="text-2xl text-parchment-ink">{t.auth.forgotTitle}</h1>
          <p className="mt-2 text-sm text-parchment-muted">
            {t.auth.forgotSubtitle}
          </p>
        </div>

        {expired ? (
          <p
            role="alert"
            className="mt-4 border-2 border-parchment-ink/40 bg-destructive/15 p-3 text-sm font-semibold text-[#7a2a1c]"
          >
            {t.auth.errorReset}
          </p>
        ) : null}

        <ForgotPasswordForm t={t} configured={isSupabaseConfigured} />

        <p className="mt-6 text-center text-sm text-parchment-muted">
          <Link
            href="/login"
            className="font-semibold text-parchment-ink underline decoration-2 underline-offset-3 hover:text-[#7a4a13]"
          >
            {t.auth.toLogin}
          </Link>
        </p>
      </div>
    </div>
  );
}
