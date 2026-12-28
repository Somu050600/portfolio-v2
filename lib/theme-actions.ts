"use client";

import { flushSync } from "react-dom";
import { useTheme } from "next-themes";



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

    document.documentElement.dataset.vtTheme = "true";
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    transition.finished.finally(() => {
      delete document.documentElement.dataset.vtTheme;
    });
  };
}

export function openThemeCustomizer() {
  window.dispatchEvent(new CustomEvent("theme:open-customizer"));
}
