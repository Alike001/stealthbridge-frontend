"use client";
import { type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

/**
 * Public-page motion, all inside gsap.matchMedia so it reverts on unmount and
 * on a reduced-motion change:
 * - one hero intro (~1.2s): kicker, headline lines, lead and buttons rise;
 *   the board settles; routes draw; one dot travels each route once.
 * - each section below the fold reveals once on scroll (opacity + 24px).
 * - one ambient loop: the headline accent tint, paused while off-screen.
 * With reduced motion nothing moves and everything is in its final state.
 */
export function useSiteMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = scope.current;
        if (!root) return;
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(q("[data-intro]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 })
          .fromTo(q("[data-board]"), { autoAlpha: 0, y: 24, rotateY: 4 }, { autoAlpha: 1, y: 0, rotateY: 0, duration: 1, clearProps: "transform" }, 0.15)
          .fromTo(q("[data-receipt]"), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.7 }, 0.5);
        const routes = Array.from(root.querySelectorAll<SVGPathElement>("[data-route]"));
        routes.forEach((path) => {
          const len = path.getTotalLength();
          tl.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 0.45);
        });
        Array.from(root.querySelectorAll<SVGCircleElement>("[data-packet]")).forEach((dot, i) => {
          const path = routes[i];
          if (!path) return;
          tl.fromTo(dot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.9 + i * 0.08)
            .to(dot, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, duration: 1.1, ease: "power1.inOut" }, 0.9 + i * 0.08)
            .to(dot, { autoAlpha: 0, duration: 0.2 }, ">-0.2");
        });

        // Below the fold: hide only what is off-screen, then reveal once.
        const reveal = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => el.getBoundingClientRect().top > window.innerHeight);
        gsap.set(reveal, { autoAlpha: 0, y: 24 });
        ScrollTrigger.batch(reveal, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, overwrite: true }),
        });

        // Fonts swap in after first layout; re-measure so triggers fire where sections really are.
        void document.fonts?.ready.then(() => ScrollTrigger.refresh());

        // The one ambient loop.
        const accent = q(".sb-accent");
        const tint = gsap.to(accent, { backgroundPosition: "100% 0", duration: 9, ease: "sine.inOut", repeat: -1, yoyo: true });
        ScrollTrigger.create({ trigger: accent[0], start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? tint.play() : tint.pause()) });
      });
      return () => mm.revert();
    },
    { scope },
  );
}
