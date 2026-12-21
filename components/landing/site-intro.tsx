"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { INTRO_EXIT_EVENT } from "@/components/landing/intro-event";
import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { cn } from "@/lib/utils";

// Total hold before the exit; mirrors the CSS no-JS delay.
const HOLD_MS = 1500;
// Exit duration; mirrors .site-intro--leaving in app/globals.css.
const EXIT_MS = 240;

type IntroPhase = "playing" | "leaving" | "gone";

export function SiteIntro({
  appName,
  tagline,
  loadingLabel,
  skipLabel,
}: {
  appName: string;
  tagline: string;
  loadingLabel: string;
  skipLabel: string;
}) {
  const [phase, setPhase] = useState<IntroPhase>("playing");
  const overlayRef = useRef<HTMLDivElement>(null);
  const exitAnnounced = useRef(false);

  const announceExit = useCallback(() => {
    if (exitAnnounced.current) return;
    exitAnnounced.current = true;
    document.documentElement.dataset.intro = "exiting";
    window.dispatchEvent(new Event(INTRO_EXIT_EVENT));
  }, []);

  // CSS provides a late fallback when JS is unavailable; once hydrated, JS
  // drives the exit so the hero entrance starts in the same frame.
  useEffect(() => {
    const element = overlayRef.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("gone");
      announceExit();
      return;
    }

    const style = getComputedStyle(element);
    if (style.visibility === "hidden") {
      setPhase("gone");
      announceExit();
      return;
    }
    if (style.transform !== "none") {
      // The CSS fallback exit already started before hydration.
      announceExit();
      const fallback = window.setTimeout(() => setPhase("gone"), EXIT_MS + 120);
      return () => window.clearTimeout(fallback);
    }

    const remaining = Math.max(0, HOLD_MS - performance.now());
    const handoff = window.setTimeout(() => {
      setPhase((current) => (current === "playing" ? "leaving" : current));
      announceExit();
    }, remaining);
    return () => window.clearTimeout(handoff);
  }, [announceExit]);

  useEffect(() => {
    if (phase !== "playing") return;

    const skip = () => {
      const element = overlayRef.current;
      if (!element || getComputedStyle(element).transform !== "none") return;
      setPhase("leaving");
      announceExit();
    };
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [phase, announceExit]);

  useEffect(() => {
    if (phase !== "leaving") return;

    const fallback = window.setTimeout(() => setPhase("gone"), EXIT_MS + 120);
    return () => window.clearTimeout(fallback);
  }, [phase]);

  if (phase === "gone") return null;

  const skip = () => {
    const element = overlayRef.current;
    // Let the auto-exit finish instead of snapping it back to the top.
    if (!element || getComputedStyle(element).transform !== "none") return;
    setPhase("leaving");
    announceExit();
  };

  return (
    <div
      ref={overlayRef}
      className={cn("site-intro", phase === "leaving" && "site-intro--leaving")}
      onPointerDown={skip}
      onAnimationStart={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "intro-exit"
        ) {
          announceExit();
        }
      }}
      onAnimationEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "intro-exit"
        ) {
          announceExit();
          setPhase("gone");
        }
      }}
    >
      <div aria-hidden className="pixel-grid-bg absolute inset-0 opacity-35" />
      <div aria-hidden className="site-intro-vignette absolute inset-0" />

      <div
        aria-hidden
        className="relative flex w-full max-w-sm flex-col items-center px-6 text-center"
      >
        <div className="relative">
          <PixelSprite
            name="coin"
            size={64}
            className="site-intro-coin drop-shadow-[4px_4px_0_rgba(0,0,0,0.45)]"
          />
          <PixelSprite
            name="star"
            size={22}
            className="site-intro-star absolute -top-3 -right-5 drop-shadow-[2px_2px_0_rgba(0,0,0,0.45)]"
          />
        </div>

        <p
          className="mt-5 animate-rise font-heading text-3xl font-bold tracking-[0.08em] text-gold uppercase text-pixel-shadow"
          style={{ animationDelay: "160ms" }}
        >
          {appName}
        </p>
        <p
          className="mt-2 max-w-xs animate-rise text-sm leading-snug text-balance text-muted-foreground"
          style={{ animationDelay: "240ms" }}
        >
          {tagline}
        </p>

        <div
          className="mt-6 flex animate-rise gap-1.5"
          style={{ animationDelay: "320ms" }}
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <span
              key={index}
              className="site-intro-seg h-2.5 w-4 border-2 border-pixel-shadow"
              style={{ animationDelay: `${360 + index * 85}ms` }}
            />
          ))}
        </div>
        <p className="mt-2.5 font-heading text-[0.6rem] tracking-[0.18em] text-muted-foreground uppercase">
          {loadingLabel}
        </p>
      </div>

      <button
        type="button"
        onClick={skip}
        className="pixel-chip absolute right-4 bottom-4 z-10 cursor-pointer px-2.5 py-1.5 text-xs transition-colors duration-150 hover:border-gold hover:text-gold active:translate-y-px sm:right-6 sm:bottom-6"
      >
        {skipLabel}
      </button>
    </div>
  );
}
