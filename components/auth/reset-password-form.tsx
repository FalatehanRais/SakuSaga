"use client";

import { Lock } from "lucide-react";
import { useActionState } from "react";

import {
  updatePassword,
  type NewPasswordState,
} from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/lib/i18n";

export function ResetPasswordForm({
  t,
  configured,
}: {
  t: Dictionary;
  configured: boolean;
}) {
  const [state, formAction, isPending] = useActionState<
    NewPasswordState,
    FormData
  >(updatePassword, null);

  const errorMessages: Record<
    NonNullable<Exclude<NewPasswordState, null>["error"]>,
    string
  > = {
    invalid: t.auth.errorPassword,
    mismatch: t.auth.resetMismatch,
    unauthorized: t.auth.errorReset,
    not_configured: t.auth.errorNotConfigured,
    generic: t.auth.errorGeneric,
  };

  return (
    <form action={formAction} className="mt-6 grid gap-4">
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
            autoComplete="new-password"
            required
            minLength={8}
            placeholder={t.auth.passwordPlaceholder}
            className="border-parchment-ink/40 bg-parchment/60 pl-9 text-parchment-ink placeholder:text-parchment-muted/70"
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="confirmPassword" className="text-parchment-ink">
          {t.auth.resetConfirm}
        </Label>
        <div className="relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-parchment-muted"
          />
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder={t.auth.passwordPlaceholder}
            className="border-parchment-ink/40 bg-parchment/60 pl-9 text-parchment-ink placeholder:text-parchment-muted/70"
          />
        </div>
      </div>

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
        {isPending ? t.common.loading : t.auth.resetButton}
      </Button>
    </form>
  );
}
