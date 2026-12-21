"use client";

import { useEffect } from "react";

import { INTRO_EXIT_EVENT } from "@/components/landing/intro-event";

// Safety net if the intro exit event is missed.
const INTRO_FALLBACK_MS = 2600;

export function LandingMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.querySelector<HTMLElement>("[data-landing-root]");
    if (!root) return;

    const revealElements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const ambientElements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-ambient]"),
    );

    // If hydration lands after the CSS intro already began its exit, the page
    // underneath is visible: keep it static instead of replaying entrances.
    const intro = document.querySelector<HTMLElement>(".site-intro");
    const introStyle = intro ? getComputedStyle(intro) : null;
    const introSettled =
      !intro ||
      introStyle?.visibility === "hidden" ||
      (introStyle !== null && introStyle.transform !== "none");

    let revealObserver: IntersectionObserver | null = null;
    let ambientObserver: IntersectionObserver | null = null;
    let fallbackTimer: number | null = null;
    let started = false;

    // Hide content just before it fades in, while the overlay still covers it.
    if (!introSettled) root.classList.add("landing-armed");

    const startReveal = () => {
      if (started) return;
      started = true;
      root.classList.add("landing-live");

      if (typeof IntersectionObserver === "undefined") {
        for (const element of revealElements) {
          element.classList.add("is-revealed");
        }
        return;
      }

      const inView = (element: HTMLElement) => {
        const rect = element.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
      };

      const pending: HTMLElement[] = [];
      for (const element of revealElements) {
        if (inView(element)) element.classList.add("is-revealed");
        else pending.push(element);
      }
      if (pending.length === 0) return;

      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-revealed");
            revealObserver?.unobserve(entry.target);
          }
        },
        { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
      );
      for (const element of pending) revealObserver.observe(element);
    };

    if (
      typeof IntersectionObserver !== "undefined" &&
      ambientElements.length > 0
    ) {
      ambientObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!(entry.target instanceof HTMLElement)) continue;
            entry.target.dataset.paused = entry.isIntersecting
              ? "false"
              : "true";
          }
        },
        { threshold: 0.01 },
      );
      for (const element of ambientElements) {
        element.dataset.paused = "true";
        ambientObserver.observe(element);
      }
    }

    const onVisibilityChange = () => {
      root.classList.toggle("landing-page-hidden", document.hidden);
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onIntroExit = () => {
      startReveal();
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };

    if (!introSettled) {
      if (document.documentElement.dataset.intro === "exiting") {
        startReveal();
      } else {
        window.addEventListener(INTRO_EXIT_EVENT, onIntroExit, { once: true });
        fallbackTimer = window.setTimeout(onIntroExit, INTRO_FALLBACK_MS);
      }
    }

    return () => {
      window.removeEventListener(INTRO_EXIT_EVENT, onIntroExit);
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      revealObserver?.disconnect();
      ambientObserver?.disconnect();
      root.classList.remove("landing-page-hidden");
    };
  }, []);

  return null;
}
