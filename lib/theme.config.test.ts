import { describe, expect, test } from "bun:test";
import { runInNewContext } from "node:vm";
import { ACCENT_PREPAINT_SCRIPT, THEME_DEFAULTS } from "./theme.config";

function runPrepaint(theme?: "light" | "dark" | "system", prefersDark = false) {
  const values: Record<string, string> = {};
  const storage = new Map<string, string>();
  if (theme) storage.set("theme", theme);

  runInNewContext(ACCENT_PREPAINT_SCRIPT, {
    document: {
      documentElement: {
        style: {
          setProperty: (name: string, value: string) => {
            values[name] = value;
          },
        },
      },
    },
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
    },
    matchMedia: () => ({ matches: prefersDark }),
  });

  return values;
}

describe("theme defaults", () => {
  test("uses light mode for a first visit before React hydrates, regardless of OS preference", () => {
    expect(THEME_DEFAULTS.mode).toBe("light");
    expect(runPrepaint(undefined, true)).toEqual({
      "--accent": "#B85423",
      "--accent-fg": "#fff",
      "--accent-soft": "rgba(184,84,35,0.14)",
    });
  });

  test("uses the configured dark accent when dark mode is stored", () => {
    expect(runPrepaint("dark")).toEqual({
      "--accent": "#7FC3B1",
      "--accent-fg": "#08251F",
      "--accent-soft": "rgba(127,195,177,0.14)",
    });
  });
});
