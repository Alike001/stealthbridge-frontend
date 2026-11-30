"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Choice = "light" | "dark" | "system";
const ORDER: Choice[] = ["light", "dark", "system"];
const LABEL: Record<Choice, string> = { light: "Light", dark: "Dark", system: "System" };

/**
 * Theme preference stored on this device only. "system" removes the explicit
 * choice so the OS setting applies (see the prefers-color-scheme tokens).
 * The pre-paint script in layout.tsx applies the stored choice before render.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [choice, setChoice] = useState<Choice>("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sb-theme");
      if (saved === "light" || saved === "dark") setChoice(saved);
    } catch { /* storage blocked: follow the system */ }
  }, []);

  function apply(next: Choice) {
    setChoice(next);
    const root = document.documentElement;
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (next === "system") localStorage.removeItem("sb-theme");
      else localStorage.setItem("sb-theme", next);
    } catch { /* not persisted; still applied for this page */ }
  }

  const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;
  return (
    <button
      type="button"
      className={`sb-theme-toggle ${className}`}
      onClick={() => apply(next)}
      aria-label={`Theme: ${LABEL[choice]}. Switch to ${LABEL[next]}`}
      title={`Theme: ${LABEL[choice]}`}
    >
      <Icon size={16} aria-hidden />
    </button>
  );
}

/** Runs before first paint so a stored theme never flashes. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("sb-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
