"use client";

import { Lock, Mail, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import {
  signIn,
  signUp,
  type AuthErrorCode,
  type AuthState,
} from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/lib/i18n";

export function AuthForm({
  mode,
  t,
  configured,
}: {
  mode: "login" | "register";
  t: Dictionary;
  configured: boolean;
}) {
  const isLogin = mode === "login";
  const action = isLogin ? signIn : signUp;
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(
    action,
    null,
  );

  const errorMessages: Record<AuthErrorCode, string> = {
    generic: t.auth.errorGeneric,
    invalid: t.auth.errorInvalid,
    email: t.auth.errorEmail,
    password: t.auth.errorPassword,
    not_configured: t.auth.errorNotConfigured,
    exists: t.auth.errorExists,
  };

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      {!isLogin ? (
        <div className="grid gap-1.5">
          <Label htmlFor="displayName" className="text-parchment-ink">
            {t.auth.name}
          </Label>
          <div className="relative">
            <UserRound
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-parchment-muted"
            />
            <Input
              id="displayName"
              name="displayName"
              autoComplete="nickname"
              required
              minLength={2}
              placeholder={t.auth.namePlaceholder}
              className="border-parchment-ink/40 bg-parchment/60 pl-9 text-parchment-ink placeholder:text-parchment-muted/70"
            />
          </div>
        </div>
      ) : null}

      <div className="grid gap-1.5">
        <Label htmlFor="email" className="text-parchment-ink">
          {t.auth.email}
        </Label>
        <div className="relative">
          <Mail
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-parchment-muted"
          />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder={t.auth.emailPlaceholder}
            className="border-parchment-ink/40 bg-parchment/60 pl-9 text-parchment-ink placeholder:text-parchment-muted/70"
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="password" className="text-parchment-ink">
          {t.auth.password}
        </Label>
        <div className="relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-parchment-muted"
          />
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
            minLength={8}
            placeholder={t.auth.passwordPlaceholder}
            className="border-parchment-ink/40 bg-parchment/60 pl-9 text-parchment-ink placeholder:text-parchment-muted/70"
          />
        </div>
        {isLogin ? (
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs text-parchment-muted underline decoration-2 underline-offset-3 hover:text-parchment-ink"
            >
              {t.auth.forgotLink}
            </Link>
          </div>
        ) : null}
      </div>

      {state?.notice === "check_email" ? (
        <p
          role="status"
          className="border-2 border-parchment-ink/40 bg-success/15 p-3 text-sm text-parchment-ink"
        >
          {t.auth.checkEmail}
        </p>
      ) : null}

      {state?.error ? (
        <p
          role="alert"
          className="border-2 border-parchment-ink/40 bg-destructive/15 p-3 text-sm font-semibold text-[#7a2a1c]"
        >
          {errorMessages[state.error]}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="mt-1 w-full disabled:bg-none disabled:bg-parchment-deep disabled:text-parchment-muted disabled:opacity-100"
        disabled={isPending || !configured}
      >
        {isPending
          ? t.common.loading
          : isLogin
            ? t.auth.loginButton
            : t.auth.registerButton}
      </Button>

      {!configured ? (
        <div className="border-2 border-parchment-ink/30 bg-parchment-ink/5 p-3">
          <p className="text-xs leading-relaxed text-parchment-muted">
            {t.auth.demoHint}
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-3 w-full">
            <Link href="/dashboard">
              <Sparkles aria-hidden />
              {t.common.demoButton}
            </Link>
          </Button>
        </div>
      ) : null}
    </form>
  );
}
