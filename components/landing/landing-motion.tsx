"use client";

import { useEffect } from "react";

import { INTRO_EXIT_EVENT } from "@/components/landing/intro-event";

// Safety net if the intro exit event is missed.
const INTRO_FALLBACK_MS = 2600;

// Entrance timing shared by hero items and scroll-revealed sections.
const REVEAL_DURATION = 1.8;
const REVEAL_EASE = "power3.out";
const REVEAL_OFFSET = 6;

// Interactive panels get a GSAP hover lift on top of the reveal.
const HOVER_TARGET_SELECTOR = "article[data-reveal], .pixel-panel-3d[data-reveal]";
const HOVER_LIFT = -6;
const HOVER_IN_DURATION = 0.35;
const HOVER_OUT_DURATION = 0.45;
const HOVER_EASE = "power3.out";

function readDelaySeconds(element: HTMLElement) {
  const raw = getComputedStyle(element).animationDelay;
  if (!raw) return 0;
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  return raw.trim().endsWith("ms") ? value / 1000 : value;
}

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

    let ambientObserver: IntersectionObserver | null = null;
    let fallbackTimer: number | null = null;
    let started = false;
    let disposed = false;
    let gsapContext: { revert: () => void } | null = null;
    const listenerCleanups: Array<() => void> = [];

    // Hide content just before it reveals, while the overlay still covers it.
    if (!introSettled) root.classList.add("landing-armed");

    const startReveal = async () => {
      if (started) return;
      started = true;
      root.classList.add("landing-live");

      try {
        const [gsapModule, scrollTriggerModule] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (disposed) return;

        const gsap = gsapModule.gsap;
        const { ScrollTrigger } = scrollTriggerModule;
        gsap.registerPlugin(ScrollTrigger);

        const inView = (element: HTMLElement) => {
          const rect = element.getBoundingClientRect();
          return rect.top < window.innerHeight * 0.92;
        };

        const reveal = (
          element: HTMLElement,
          offset: number,
          duration: number,
          delay: number,
        ) => {
          gsap.fromTo(
            element,
            { opacity: 0, y: offset },
            {
              opacity: 1,
              y: 0,
              duration,
              delay,
              ease: REVEAL_EASE,
              overwrite: "auto",
              onStart: () => element.classList.add("is-revealed"),
            },
          );
        };

        gsapContext = gsap.context(() => {
          const header = root.querySelector<HTMLElement>(".site-header-drop");
          if (header) reveal(header, -8, 0.2, 0);

          const heroElements = Array.from(
            root.querySelectorAll<HTMLElement>(".hero-rise"),
          );
          for (const element of heroElements) {
            reveal(
              element,
              REVEAL_OFFSET,
              REVEAL_DURATION,
              readDelaySeconds(element),
            );
          }

          for (const element of revealElements) {
            const delay = readDelaySeconds(element);
            if (inView(element)) {
              reveal(element, REVEAL_OFFSET, REVEAL_DURATION, delay);
              continue;
            }

            gsap.set(element, { opacity: 0, y: REVEAL_OFFSET });
            ScrollTrigger.create({
              trigger: element,
              start: "top 92%",
              once: true,
              onEnter: () => {
                gsap.to(element, {
                  opacity: 1,
                  y: 0,
                  duration: REVEAL_DURATION,
                  delay,
                  ease: REVEAL_EASE,
                  overwrite: "auto",
                  onStart: () => element.classList.add("is-revealed"),
                });
              },
            });
          }

          if (
            window.matchMedia("(hover: hover) and (pointer: fine)").matches
          ) {
            const hoverTargets = Array.from(
              root.querySelectorAll<HTMLElement>(HOVER_TARGET_SELECTOR),
            );
            for (const element of hoverTargets) {
              const onEnter = () => {
                gsap.to(element, {
                  y: HOVER_LIFT,
                  duration: HOVER_IN_DURATION,
                  ease: HOVER_EASE,
                  overwrite: "auto",
                });
              };
              const onLeave = () => {
                gsap.to(element, {
                  y: 0,
                  duration: HOVER_OUT_DURATION,
                  ease: HOVER_EASE,
                  overwrite: "auto",
                });
              };
              element.addEventListener("pointerenter", onEnter);
              element.addEventListener("pointerleave", onLeave);
              listenerCleanups.push(() => {
                element.removeEventListener("pointerenter", onEnter);
                element.removeEventListener("pointerleave", onLeave);
              });
            }
          }
        }, root);
      } catch {
        // Without GSAP (chunk error/offline), show the content statically.
        root.classList.remove("landing-armed");
      }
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
      void startReveal();
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };

    if (!introSettled) {
      if (document.documentElement.dataset.intro === "exiting") {
        void startReveal();
      } else {
        window.addEventListener(INTRO_EXIT_EVENT, onIntroExit, { once: true });
        fallbackTimer = window.setTimeout(onIntroExit, INTRO_FALLBACK_MS);
      }
    }

    return () => {
      disposed = true;
      window.removeEventListener(INTRO_EXIT_EVENT, onIntroExit);
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ambientObserver?.disconnect();
      for (const cleanup of listenerCleanups) cleanup();
      gsapContext?.revert();
      root.classList.remove("landing-armed", "landing-live");
      root.classList.remove("landing-page-hidden");
    };
  }, []);

  return null;
}
