"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { updateProfile } from "@/app/actions/profile";
import { setLocaleAction } from "@/app/actions/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Dictionary } from "@/lib/i18n";
import { type Locale, locales } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function SettingsForm({
  t,
  locale,
  defaultName,
  email,
}: {
  t: Dictionary;
  locale: Locale;
  defaultName: string;
  email: string;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const displayName = String(
      new FormData(event.currentTarget).get("displayName") ?? "",
    );

    startTransition(async () => {
      const result = await updateProfile({ displayName });

      if (result.status === "saved") {
        toast.success(t.pages.settingsSaved);
        router.refresh();
        return;
      }

      if (result.status === "demo") {
        toast.success(t.common.demoSaved, {
          description: t.dashboard.demoNotice,
        });
        return;
      }

      toast.error(t.common.saveFailed);
    });
  }

  return (
    <section className="pixel-panel p-4 sm:p-5">
      <h3 className="font-heading text-sm text-parchment-ink">
        {t.pages.settingsProfile}
      </h3>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="displayName" className="text-parchment-ink">
              {t.pages.settingsDisplayName}
            </Label>
            <Input
              id="displayName"
              name="displayName"
              defaultValue={defaultName}
              required
              minLength={2}
              maxLength={40}
              className="border-parchment-ink/40 bg-parchment/60 text-parchment-ink"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="email" className="text-parchment-ink">
              {t.pages.settingsEmail}
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={email}
              readOnly
              aria-disabled="true"
              className="cursor-not-allowed border-parchment-ink/40 bg-parchment/40 text-parchment-ink"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="currency" className="text-parchment-ink">
              {t.pages.settingsCurrency}
            </Label>
            <Select defaultValue="IDR" disabled>
              <SelectTrigger
                id="currency"
                className="w-full border-parchment-ink/40 bg-parchment/40 text-parchment-ink disabled:opacity-100"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IDR">IDR — Rupiah</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-[0.6rem] text-parchment-muted">
              {t.pages.settingsCurrencyNote}
            </p>
          </div>

          <div className="grid gap-1.5">
            <span className="text-sm font-medium text-parchment-ink">
              {t.pages.settingsLanguage}
            </span>
            <div className="flex gap-2">
              {locales.map((option) => (
                <button
                  key={option}
                  type="button"
                  disabled={isPending || option === locale}
                  onClick={() =>
                    startTransition(() => setLocaleAction(option))
                  }
                  className={cn(
                    "flex-1 border-2 px-3 py-2 font-heading text-[0.6rem] tracking-wider uppercase transition-colors",
                    option === locale
                      ? "border-pixel-shadow bg-gold text-[#2a1d16]"
                      : "border-parchment-ink/40 bg-parchment/40 text-parchment-muted hover:bg-parchment-ink/10",
                  )}
                >
                  {option === "id" ? "Indonesia" : "English"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Button type="submit" size="sm" disabled={isPending}>
            <Save aria-hidden />
            {t.pages.settingsSave}
          </Button>
        </div>
      </form>
    </section>
  );
}
