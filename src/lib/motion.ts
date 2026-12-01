"use client";
/**
 * The one motion system for StealthBridge. GSAP plugins are registered here,
 * once; every animated surface imports from this module.
 *
 * Tokens: 0.2s UI, 0.45s elements, 0.7s section reveals, hero intro <= 1.2s.
 * Eases: expo.out for entrances, power2.inOut for drawing, power2.out for UI.
 * Only transform and opacity animate. With reduced motion (gsap.matchMedia)
 * nothing moves and every element is in its final state.
 */
import { type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

export { gsap, ScrollTrigger };

export const DURATION = { ui: 0.2, element: 0.45, section: 0.7, hero: 1.2 } as const;
export const EASE = { enter: "expo.out", draw: "power2.inOut", ui: "power2.out" } as const;
export const STAGGER = { lines: 0.08 } as const;
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

declare global {
  interface Window {
    /** Test hook: number of live ScrollTriggers, to catch leaks across route changes. */
    __sbScrollTriggers?: () => number;
  }
}
if (typeof window !== "undefined") window.__sbScrollTriggers = () => ScrollTrigger.getAll().length;

type Q = (selector: string) => Element[];

/**
 * The shared hero intro: kicker, headline lines (stagger 0.08), lead, then
 * buttons. Elements carry `data-intro`; CSS hides them before first paint only
 * when motion is allowed, so the hero is complete without JavaScript.
 */
export function heroIntro(q: Q): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: EASE.enter } });
  tl.fromTo(q("[data-intro]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: STAGGER.lines });
  return tl;
}

const played = new Set<string>();

/**
 * A hero intro plays once per page load: coming back to a page in the same
 * session jumps its intro straight to the final state.
 */
export function playOnce(key: string, tl: gsap.core.Timeline) {
  if (played.has(key)) tl.progress(1);
  played.add(key);
}

/** Below the fold: hide only what is off-screen, then reveal each once (opacity + 24px). */
export function revealOnScroll(root: HTMLElement) {
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
    (el) => el.getBoundingClientRect().top > window.innerHeight,
  );
  if (!items.length) return;
  gsap.set(items, { autoAlpha: 0, y: 24 });
  ScrollTrigger.batch(items, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: DURATION.section, ease: EASE.enter, stagger: 0.08, overwrite: true }),
  });
  // Fonts swap in after first layout; re-measure so triggers fire where sections are.
  void document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/**
 * The page's single slow ambient loop. It runs only while `trigger` is on
 * screen and the document is visible. Returns a cleanup for the listener.
 */
export function ambientLoop(tween: gsap.core.Animation, trigger: Element | undefined): () => void {
  if (!trigger) {
    tween.kill();
    return () => {};
  }
  let onScreen = false;
  const sync = () => (onScreen && !document.hidden ? tween.play() : tween.pause());
  tween.pause();
  ScrollTrigger.create({ trigger, start: "top bottom", end: "bottom top", onToggle: (self) => { onScreen = self.isActive; sync(); } });
  document.addEventListener("visibilitychange", sync);
  return () => document.removeEventListener("visibilitychange", sync);
}

/**
 * Runs a page's motion inside gsap.matchMedia, scoped to `scope`. Everything
 * it creates (timelines, ScrollTriggers, listeners) is reverted on unmount and
 * when the reduced-motion preference changes.
 */
export function usePageMotion(scope: RefObject<HTMLElement | null>, build: (root: HTMLElement, q: Q) => void | (() => void)) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const root = scope.current;
        if (!root) return;
        return build(root, gsap.utils.selector(root));
      });
      return () => mm.revert();
    },
    { scope },
  );
}
