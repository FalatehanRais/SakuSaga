"use client";

import { Mail } from "lucide-react";
import { useActionState } from "react";

import {
  requestPasswordReset,
  type PasswordResetState,
} from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/lib/i18n";

export function ForgotPasswordForm({
  t,
  configured,
}: {
  t: Dictionary;
  configured: boolean;
}) {
  const [state, formAction, isPending] = useActionState<
    PasswordResetState,
    FormData
  >(requestPasswordReset, null);

  const errorMessage =
    state?.error === "email"
      ? t.auth.errorEmailFormat
      : state?.error === "not_configured"
        ? t.auth.errorNotConfigured
        : t.auth.errorGeneric;

  return (
    <form action={formAction} className="mt-6 grid gap-4">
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

      {state?.notice === "sent" ? (
        <p
          role="status"
          className="border-2 border-parchment-ink/40 bg-success/15 p-3 text-sm text-parchment-ink"
        >
          {t.auth.forgotSent}
        </p>
      ) : null}

      {state?.error ? (
        <p
          role="alert"
          className="border-2 border-parchment-ink/40 bg-destructive/15 p-3 text-sm font-semibold text-[#7a2a1c]"
        >
          {errorMessage}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="mt-1 w-full disabled:bg-none disabled:bg-parchment-deep disabled:text-parchment-muted disabled:opacity-100"
        disabled={isPending || !configured}
      >
        {isPending ? t.common.loading : t.auth.forgotButton}
      </Button>
    </form>
  );
}
