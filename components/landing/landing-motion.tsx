"use client";

import { useEffect } from "react";

import { INTRO_EXIT_EVENT } from "@/components/landing/intro-event";

// Safety net if the intro exit event is missed.
const INTRO_FALLBACK_MS = 2600;

// Entrance timing shared by hero items and scroll-revealed sections.
const REVEAL_DURATION = 1.8;
const REVEAL_EASE = "sakuOut";
const REVEAL_OFFSET = 6;

// Interactive panels get a GSAP hover lift on top of the reveal.
const HOVER_TARGET_SELECTOR = "article[data-reveal], .pixel-panel-3d[data-reveal]";
const HOVER_LIFT = -6;
const HOVER_IN_DURATION = 0.35;
const HOVER_OUT_DURATION = 0.45;
const HOVER_EASE = "sakuLift";

// CustomEase curves: quick pixel snap into a long, smooth settle.
const OUT_EASE_PATH = "M0,0 C0.16,1 0.3,1 1,1";
const LIFT_EASE_PATH = "M0,0 C0.34,1 0.64,1 1,1";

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
        const [
          gsapModule,
          scrollTriggerModule,
          customEaseModule,
          draggableModule,
        ] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/CustomEase"),
          import("gsap/Draggable"),
        ]);
        if (disposed) return;

        const gsap = gsapModule.gsap;
        const { ScrollTrigger } = scrollTriggerModule;
        const { CustomEase } = customEaseModule;
        const { Draggable } = draggableModule;
        gsap.registerPlugin(ScrollTrigger, CustomEase, Draggable);
        CustomEase.create("sakuOut", OUT_EASE_PATH);
        CustomEase.create("sakuLift", LIFT_EASE_PATH);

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

        const adventureSection = root.querySelector<HTMLElement>(
          "[data-adventure-scroll]",
        );
        const adventureViewport = root.querySelector<HTMLElement>(
          "[data-adventure-viewport]",
        );
        const adventureTrack = root.querySelector<HTMLElement>(
          "[data-adventure-track]",
        );
        const adventureRail =
          root.querySelector<HTMLElement>("[data-adventure-rail]");
        const adventureKnob =
          root.querySelector<HTMLElement>("[data-adventure-knob]");
        const adventureFill = root.querySelector<HTMLElement>(
          "[data-adventure-progress]",
        );

        if (
          adventureSection &&
          adventureViewport &&
          adventureTrack &&
          adventureRail &&
          adventureKnob
        ) {
          const section = adventureSection;
          const viewport = adventureViewport;
          const track = adventureTrack;
          const rail = adventureRail;
          const knob = adventureKnob;
          const fill = adventureFill;

          const getTravel = () =>
            Math.max(0, rail.clientWidth - knob.offsetWidth);
          const setProgressVisual = (value: number) => {
            const clamped = Math.min(1, Math.max(0, value));
            gsap.set(knob, { x: clamped * getTravel() });
            if (fill) gsap.set(fill, { scaleX: clamped });
          };

          const adventureMedia = gsap.matchMedia();
          listenerCleanups.push(() => adventureMedia.revert());

          adventureMedia.add("(min-width: 900px)", () => {
            section.classList.add("adventure-pinned");

            let progress = 0;
            let knobDragging = false;

            const getDistance = () =>
              Math.max(0, track.scrollWidth - viewport.clientWidth);

            const tween = gsap.to(track, {
              x: () => -getDistance(),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: () => "+=" + Math.max(1, getDistance()),
                pin: true,
                scrub: 0.8,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  progress = self.progress;
                  if (!knobDragging) setProgressVisual(progress);
                },
                onRefresh: (self) => {
                  progress = self.progress;
                  if (!knobDragging) setProgressVisual(progress);
                },
              },
            });
            const trigger = tween.scrollTrigger;
            if (!trigger) return;
            setProgressVisual(0);

            const goToProgress = (value: number) => {
              const clamped = Math.min(1, Math.max(0, value));
              progress = clamped;
              window.scrollTo(
                0,
                trigger.start + clamped * (trigger.end - trigger.start),
              );
            };

            // Dragging the cards delegates to the pinned scroll position, so
            // ScrollTrigger's scrub keeps the horizontal glide smooth.
            const proxy = document.createElement("div");
            proxy.setAttribute("aria-hidden", "true");
            proxy.style.cssText =
              "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;";
            document.body.appendChild(proxy);

            let lastDragX: number | null = null;
            const viewportDrag = Draggable.create(proxy, {
              trigger: viewport,
              type: "x",
              allowContextMenu: true,
              onPress() {
                lastDragX = this.x;
              },
              onDragStart() {
                section.dataset.dragging = "true";
                lastDragX = this.x;
              },
              onDrag() {
                if (lastDragX === null) {
                  lastDragX = this.x;
                  return;
                }
                const delta = this.x - lastDragX;
                lastDragX = this.x;
                const distance = getDistance();
                if (distance <= 0) return;
                goToProgress(progress - delta / distance);
              },
              onDragEnd() {
                delete section.dataset.dragging;
                lastDragX = null;
              },
            });

            const knobDrag = Draggable.create(knob, {
              type: "x",
              bounds: rail,
              onDragStart() {
                knobDragging = true;
              },
              onDrag() {
                const travel = getTravel();
                if (travel <= 0) return;
                goToProgress(this.x / travel);
              },
              onDragEnd() {
                knobDragging = false;
                setProgressVisual(progress);
              },
            });

            return () => {
              for (const instance of [...viewportDrag, ...knobDrag]) {
                instance.kill();
              }
              proxy.remove();
              delete section.dataset.dragging;
              section.classList.remove("adventure-pinned");
            };
          });

          // Mobile / narrow screens keep virtual scrolling in the viewport,
          // but the rail knob and card dragging stay wired to that scroll so
          // the slider below the cards responds to touch as well.
          adventureMedia.add("(max-width: 899px)", () => {
            section.classList.add("adventure-native");

            let progress = 0;
            let knobDragging = false;

            const getDistance = () =>
              Math.max(0, viewport.scrollWidth - viewport.clientWidth);
            const syncFromScroll = () => {
              const distance = getDistance();
              progress = distance > 0 ? viewport.scrollLeft / distance : 0;
              if (!knobDragging) setProgressVisual(progress);
            };

            viewport.addEventListener("scroll", syncFromScroll, {
              passive: true,
            });
            window.addEventListener("resize", syncFromScroll);
            syncFromScroll();

            const jumpToRatio = (ratio: number) => {
              const distance = getDistance();
              if (distance <= 0) return;
              const target = Math.min(1, Math.max(0, ratio)) * distance;
              viewport.scrollTo({ left: target, behavior: "smooth" });
            };

            const onRailPointerDown = (event: PointerEvent) => {
              if (
                event.target instanceof Node &&
                (event.target === knob || knob.contains(event.target))
              ) {
                return;
              }
              const travel = getTravel();
              if (travel <= 0) return;
              const rect = rail.getBoundingClientRect();
              jumpToRatio(
                (event.clientX - rect.left - knob.offsetWidth / 2) / travel,
              );
            };
            rail.addEventListener("pointerdown", onRailPointerDown);

            const proxy = document.createElement("div");
            proxy.setAttribute("aria-hidden", "true");
            proxy.style.cssText =
              "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;";
            document.body.appendChild(proxy);

            let dragStartX = 0;
            let dragStartScroll = 0;
            const viewportDrag = Draggable.create(proxy, {
              trigger: viewport,
              type: "x",
              allowContextMenu: true,
              onPress() {
                dragStartX = this.x;
                dragStartScroll = viewport.scrollLeft;
              },
              onDragStart() {
                section.dataset.dragging = "true";
                dragStartX = this.x;
                dragStartScroll = viewport.scrollLeft;
              },
              onDrag() {
                viewport.scrollLeft =
                  dragStartScroll - (this.x - dragStartX);
              },
              onDragEnd() {
                delete section.dataset.dragging;
              },
            });

            const knobDrag = Draggable.create(knob, {
              type: "x",
              bounds: rail,
              onDragStart() {
                knobDragging = true;
                section.dataset.dragging = "true";
              },
              onDrag() {
                const travel = getTravel();
                if (travel <= 0) return;
                const next = Math.min(1, Math.max(0, this.x / travel));
                progress = next;
                setProgressVisual(next);
                viewport.scrollLeft = next * getDistance();
              },
              onDragEnd() {
                knobDragging = false;
                delete section.dataset.dragging;
                syncFromScroll();
              },
            });

            return () => {
              viewport.removeEventListener("scroll", syncFromScroll);
              window.removeEventListener("resize", syncFromScroll);
              rail.removeEventListener("pointerdown", onRailPointerDown);
              for (const instance of [...viewportDrag, ...knobDrag]) {
                instance.kill();
              }
              proxy.remove();
              delete section.dataset.dragging;
              section.classList.remove("adventure-native");
            };
          });
        }

        ScrollTrigger.refresh();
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
