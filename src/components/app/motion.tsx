"use client";
import { MotionConfig, motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

/**
 * App motion layer (Framer Motion). Short, purposeful transitions only: a page
 * enters, a list settles. `reducedMotion="user"` disables transforms for people
 * who ask their OS for less motion. The public site keeps GSAP for its
 * scroll-driven storytelling.
 */
const EASE = [0.22, 1, 0.36, 1] as const;

export function AppMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.24, ease: EASE }}>{children}</MotionConfig>;
}

/** Re-keyed by the shell on route change so each page enters once. */
export function PageEnter({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE }}>
      {children}
    </motion.div>
  );
}

export function Rise({ delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay }} {...props} />;
}

export const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
};
export const itemVariants = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE } },
};
export { motion };
