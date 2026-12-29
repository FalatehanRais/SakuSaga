"use client";

import {
  BookOpenText,
  ChevronDown,
  Egg,
  Flame,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Repeat,
  ScrollText,
  Settings,
  Swords,
  Target,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ComponentType } from "react";

import { signOut } from "@/app/(auth)/actions";
import { Logo } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatNumber, getInitials } from "@/lib/format";
import { getPlayerTitle, getXpProgress } from "@/lib/game";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Player } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

// The App Router runtime upgrades a hovered prefetch to a full payload when
// `experimental.dynamicOnHover` is enabled, but next/link's shared type omits it.
const HoverPrefetchLink = Link as unknown as ComponentType<
  React.ComponentProps<typeof Link> & { unstable_dynamicOnHover?: boolean }
>;

function getNavGroups(t: Dictionary) {
  return [
    {
      label: t.nav.main,
      items: [
        { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
        { href: "/transactions", label: t.nav.transactions, icon: BookOpenText },
        { href: "/recurring", label: t.nav.recurring, icon: Repeat },
        { href: "/budgets", label: t.nav.budgets, icon: Swords },
        { href: "/goals", label: t.nav.goals, icon: Target },
        { href: "/debts", label: t.nav.debts, icon: HandCoins },
      ] satisfies NavItem[],
    },
    {
      label: t.nav.game,
      items: [
        { href: "/quests", label: t.nav.quests, icon: ScrollText },
        { href: "/achievements", label: t.nav.achievements, icon: Trophy },
        { href: "/companion", label: t.nav.companion, icon: Egg },
      ] satisfies NavItem[],
    },
  ];
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  pathname,
  t,
  locale,
  demo,
  player,
  onNavigate,
}: {
  pathname: string;
  t: Dictionary;
  locale: Locale;
  demo: boolean;
  player: Player;
  onNavigate?: () => void;
}) {
  const progress = getXpProgress(player.totalXp);
  const title = getPlayerTitle(progress.level, t.dashboard.playerTitles);
  const groups = getNavGroups(t);
  const languageLabels = {
    toEnglish: t.common.switchToEnglish,
    toIndonesian: t.common.switchToIndonesian,
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-16 shrink-0 items-center border-b-2 border-pixel-shadow px-5">
        <Link href="/" onClick={onNavigate} aria-label={t.common.appName}>
          <Logo />
        </Link>
      </div>

      <div className="p-3">
        <div className="pixel-panel p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center border-2 border-pixel-shadow bg-[#263a22]">
              <PixelSprite name="slime" size={28} />
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-xs text-parchment-ink">
                {player.name}
              </p>
              <p className="truncate text-[0.65rem] text-parchment-muted">
                {title}
              </p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between text-[0.6rem] text-parchment-muted">
            <span>
              {t.dashboard.playerLevelLabel} {progress.level}
            </span>
            <span>
              {progress.current}/{progress.required} XP
            </span>
          </div>
          <div className="xp-track mt-1 h-2">
            <div className="xp-fill" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
        {demo ? (
          <p className="mt-2 border-2 border-gold/30 bg-gold/10 px-2 py-1 text-center font-heading text-[0.55rem] tracking-wider text-gold uppercase">
            {t.common.demoBadge}
          </p>
        ) : null}
      </div>

      <nav
        aria-label={t.common.menu}
        className="flex-1 space-y-5 overflow-y-auto px-3 pb-4"
      >
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-1 font-heading text-[0.55rem] tracking-[0.2em] text-muted-foreground uppercase">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <HoverPrefetchLink
                    key={item.href}
                    href={item.href}
                    prefetch={active ? false : null}
                    unstable_dynamicOnHover
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 border-2 px-2.5 py-2 font-heading text-[0.65rem] tracking-[0.06em] uppercase transition-colors duration-150",
                      active
                        ? "border-pixel-shadow bg-gold text-[#2a1d16] shadow-pixel-sm"
                        : "border-transparent text-sidebar-foreground/80 hover:border-pixel-shadow/50 hover:bg-wood-light hover:text-foreground",
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    <span>{item.label}</span>
                    {active ? (
                      <span
                        aria-hidden
                        className="ml-auto size-1.5 bg-pixel-shadow"
                      />
                    ) : null}
                  </HoverPrefetchLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t-2 border-pixel-shadow p-3">
        <HoverPrefetchLink
          href="/settings"
          prefetch={isActive(pathname, "/settings") ? false : null}
          unstable_dynamicOnHover
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-2.5 border-2 px-2.5 py-2 font-heading text-[0.65rem] tracking-[0.06em] uppercase transition-colors duration-150",
            isActive(pathname, "/settings")
              ? "border-pixel-shadow bg-gold text-[#2a1d16]"
              : "border-transparent text-sidebar-foreground/80 hover:bg-wood-light hover:text-foreground",
          )}
        >
          <Settings className="size-4" aria-hidden />
          {t.nav.settings}
        </HoverPrefetchLink>
        <form action={signOut} className="mt-1">
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start px-2.5 text-[0.65rem] text-muted-foreground hover:text-hp"
          >
            <LogOut aria-hidden />
            {t.common.logout}
          </Button>
        </form>
        <div className="mt-2 px-1">
          <LanguageToggle
            locale={locale}
            labels={languageLabels}
            className="w-full justify-center"
          />
        </div>
      </div>
    </div>
  );
}

export function AppShell({
  children,
  t,
  locale,
  demo,
  player,
}: {
  children: React.ReactNode;
  t: Dictionary;
  locale: Locale;
  demo: boolean;
  player: Player;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const groups = getNavGroups(t);
  const activeItem = groups
    .flatMap((group) => group.items)
    .find((item) => isActive(pathname, item.href));
  const pageTitle = activeItem?.label
    ?? (pathname.startsWith("/settings") ? t.nav.settings : t.nav.dashboard);
  const progress = getXpProgress(player.totalXp);
  const languageLabels = {
    toEnglish: t.common.switchToEnglish,
    toIndonesian: t.common.switchToIndonesian,
  };

  return (
    <div className="flex min-h-dvh overflow-x-clip">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r-3 border-pixel-shadow lg:flex lg:flex-col">
        <SidebarContent
          pathname={pathname}
          t={t}
          locale={locale}
          demo={demo}
          player={player}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b-3 border-pixel-shadow bg-wood-dark px-4 sm:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label={t.common.menu}
              >
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-r-3 border-pixel-shadow p-0"
              showCloseButton={false}
            >
              <SheetTitle className="sr-only">{t.common.menu}</SheetTitle>
              <SidebarContent
                pathname={pathname}
                t={t}
                locale={locale}
                demo={demo}
                player={player}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <div className="min-w-0">
            <p className="hidden font-heading text-[0.5rem] tracking-[0.2em] text-muted-foreground uppercase sm:block">
              {t.common.appName} ·{" "}
              {pathname.startsWith("/settings")
                ? t.nav.account
                : activeItem
                  ? t.nav.game
                  : t.nav.main}
            </p>
            <h1 className="truncate font-heading text-sm text-foreground">
              {pageTitle}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span className="pixel-chip hidden sm:inline-flex">
              <Flame className="size-3 text-hp" aria-hidden />
              {player.streak} {t.common.days}
            </span>
            <span className="pixel-chip">
              <PixelSprite name="coin" size={12} />
              {formatNumber(player.gold, locale)}
            </span>
            <LanguageToggle
              locale={locale}
              labels={languageLabels}
              className="hidden sm:inline-flex"
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-none p-0"
                  aria-label={t.nav.account}
                >
                  <Avatar className="size-8 border-2 border-pixel-shadow">
                    <AvatarFallback className="bg-gold font-heading text-[0.65rem] leading-none text-[#2a1d16]">
                      {getInitials(player.name)}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="hidden size-3 sm:block" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2">
                <DropdownMenuLabel className="px-2 py-1.5">
                  <span className="block font-heading text-[0.6rem] tracking-wider text-gold uppercase">
                    {t.dashboard.playerTitle}
                  </span>
                  <span className="block truncate text-sm text-foreground">
                    {player.name} · {t.dashboard.playerLevelLabel} {progress.level}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    href="/settings"
                    prefetch={false}
                    className="flex cursor-pointer items-center gap-2 px-2 py-2"
                  >
                    <Settings className="size-4" aria-hidden />
                    {t.nav.settings}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/companion"
                    prefetch={false}
                    className="flex cursor-pointer items-center gap-2 px-2 py-2"
                  >
                    <Egg className="size-4" aria-hidden />
                    {t.nav.companion}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className="cursor-pointer gap-2 px-2 py-2"
                  onSelect={() => {
                    void signOut();
                  }}
                >
                  <LogOut className="size-4" aria-hidden />
                  {t.common.logout}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {demo ? (
          <div className="border-b-2 border-pixel-shadow bg-gold/10 px-4 py-1.5 text-center font-heading text-[0.55rem] tracking-[0.08em] text-gold">
            {t.common.demoNotice}{" "}
            <a
              href="/demo/exit"
              className="underline decoration-2 underline-offset-2 hover:text-foreground"
            >
              {t.common.demoExit}
            </a>
          </div>
        ) : null}

        <main
          id="main"
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>

        <footer className="border-t-3 border-pixel-shadow bg-wood-dark px-4 py-3 text-center text-[0.65rem] text-muted-foreground">
          {t.footer.rights} · {t.footer.disclaimer}
        </footer>
      </div>
    </div>
  );
}
