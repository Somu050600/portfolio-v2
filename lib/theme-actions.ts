"use client";

import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

let activeWipe: ViewTransition | null = null;

export function useThemeToggleAction() {
  const { resolvedTheme, setTheme } = useTheme();

  return async () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!document.startViewTransition || reducedMotion) {
      setTheme(next);
      return;
    }

    const root = document.documentElement;
    root.dataset.vtTheme = "";
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    activeWipe = transition;

    try {
      await transition.finished;
    } finally {
      if (activeWipe === transition) {
        activeWipe = null;
        delete root.dataset.vtTheme;
      }
    }
  };
}

export function openThemeCustomizer() {
  window.dispatchEvent(new CustomEvent("theme:open-customizer"));
}
