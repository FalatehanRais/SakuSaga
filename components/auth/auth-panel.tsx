import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form";
import type { Dictionary } from "@/lib/i18n";

export function AuthPanel({
  mode,
  t,
  configured,
}: {
  mode: "login" | "register";
  t: Dictionary;
  configured: boolean;
}) {
  const isLogin = mode === "login";

  return (
    <div className="w-full max-w-md animate-rise">
      <div className="pixel-panel pixel-panel-3d relative px-6 pt-10 pb-6 sm:px-8 sm:pb-8">
        <span className="banner banner-red absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
          {isLogin ? t.auth.badgeLogin : t.auth.badgeRegister}
        </span>

        <div className="mt-2 text-center">
          <h1 className="text-2xl text-parchment-ink">
            {isLogin ? t.auth.loginTitle : t.auth.registerTitle}
          </h1>
          <p className="mt-2 text-sm text-parchment-muted">
            {isLogin ? t.auth.loginSubtitle : t.auth.registerSubtitle}
          </p>
        </div>

        <AuthForm mode={mode} t={t} configured={configured} />

        <p className="mt-6 text-center text-sm text-parchment-muted">
          {isLogin ? t.auth.noAccount : t.auth.haveAccount}{" "}
          <Link
            href={isLogin ? "/register" : "/login"}
            className="font-semibold text-parchment-ink underline decoration-2 underline-offset-3 hover:text-[#7a4a13]"
          >
            {isLogin ? t.auth.toRegister : t.auth.toLogin}
          </Link>
        </p>
      </div>
    </div>
  );
}
