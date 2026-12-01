"use client";
import { type RefObject } from "react";
import { ambientLoop, DURATION, EASE, gsap, heroIntro, playOnce, revealOnScroll, usePageMotion } from "@/lib/motion";

/**
 * Home: one hero intro (kicker, headline lines, lead, buttons), the board
 * settles, routes draw, then one dot travels each route once. Sections reveal
 * once on scroll. Ambient loop: the glow behind the board breathes, paused off-screen.
 */
export function useSiteMotion(scope: RefObject<HTMLElement | null>) {
  usePageMotion(scope, (root, q) => {
    const tl = heroIntro(q);
    tl.fromTo(q("[data-board]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: DURATION.section }, 0.15)
      .fromTo(q("[data-receipt]"), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: DURATION.element }, 0.5);
    const routes = Array.from(root.querySelectorAll<SVGPathElement>("[data-route]"));
    routes.forEach((path) => {
      const len = path.getTotalLength();
      tl.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.5, ease: EASE.draw }, 0.35);
    });
    Array.from(root.querySelectorAll<SVGCircleElement>("[data-packet]")).forEach((dot, i) => {
      const path = routes[i];
      if (!path) return;
      const at = 0.7 + i * 0.05;
      tl.fromTo(dot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, at)
        .to(dot, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, duration: 0.35, ease: EASE.draw }, at)
        .to(dot, { autoAlpha: 0, duration: 0.05 }, at + 0.35);
    });
    playOnce("home", tl);
    revealOnScroll(root);
    const glow = q("[data-glow]");
    return ambientLoop(gsap.to(glow, { scale: 1.08, opacity: 0.7, duration: 6, ease: "sine.inOut", repeat: -1, yoyo: true }), glow[0]);
  });
}
