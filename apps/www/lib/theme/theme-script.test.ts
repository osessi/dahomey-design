import { describe, expect, it } from "vitest";
import { onColor } from "./contrast";
import { STORAGE_KEYS } from "./presets";
import { themeScript } from "./theme-script";

type Env = { stored?: Record<string, string>; prefersLight?: boolean; throwOnStorage?: boolean };

/** Runs the inline script against a minimal fake document and returns the resulting <html> state. */
function run({ stored = {}, prefersLight = false, throwOnStorage = false }: Env) {
  const attrs: Record<string, string> = {};
  const style: Record<string, string> = {};
  const root = {
    setAttribute: (k: string, v: string) => (attrs[k] = v),
    style: {
      setProperty: (k: string, v: string) => (style[k] = v),
      colorScheme: "",
    },
  };
  const localStorage = {
    getItem: (k: string) => {
      if (throwOnStorage) throw new Error("denied");
      return stored[k] ?? null;
    },
  };
  const matchMedia = (q: string) => ({ matches: q.includes("light") && prefersLight });
  new Function("document", "localStorage", "matchMedia", themeScript)(
    { documentElement: root },
    localStorage,
    matchMedia,
  );
  return { attrs, style, colorScheme: root.style.colorScheme };
}

describe("themeScript", () => {
  it("defaults to dark + laterite", () => {
    const { attrs, style } = run({});
    expect(attrs["data-theme"]).toBe("dark");
    expect(attrs["data-preset"]).toBe("laterite");
    expect(style).toEqual({});
  });

  it("follows prefers-color-scheme when nothing is stored", () => {
    expect(run({ prefersLight: true }).attrs["data-theme"]).toBe("light");
  });

  it("applies the stored mode and preset over the system preference", () => {
    const { attrs, colorScheme } = run({
      prefersLight: true,
      stored: { [STORAGE_KEYS.mode]: "dark", [STORAGE_KEYS.preset]: "kente" },
    });
    expect(attrs["data-theme"]).toBe("dark");
    expect(attrs["data-preset"]).toBe("kente");
    expect(colorScheme).toBe("dark");
  });

  it("ignores invalid stored values", () => {
    const { attrs } = run({
      stored: { [STORAGE_KEYS.mode]: "neon", [STORAGE_KEYS.preset]: "gold" },
    });
    expect(attrs["data-theme"]).toBe("dark");
    expect(attrs["data-preset"]).toBe("laterite");
  });

  it("applies a stored custom palette with a readable foreground", () => {
    const { style } = run({
      stored: {
        [STORAGE_KEYS.custom]: JSON.stringify({ primary: "#e9eef2", brand2: "#123456", brand3: "#abcdef" }),
      },
    });
    expect(style).toEqual({
      "--primary": "#e9eef2",
      "--primary-foreground": onColor("#e9eef2"),
      "--brand-2": "#123456",
      "--brand-3": "#abcdef",
    });
  });

  it("computes the same foreground as onColor for many colours", () => {
    for (const primary of ["#c4521a", "#238052", "#3172e0", "#6f60e6", "#14171a", "#808080", "#7a7a7a"]) {
      const { style } = run({
        stored: { [STORAGE_KEYS.custom]: JSON.stringify({ primary, brand2: "#000000", brand3: "#000000" }) },
      });
      expect(style["--primary-foreground"], primary).toBe(onColor(primary));
    }
  });

  it("rejects a custom palette that is not three hex colours", () => {
    const { style } = run({
      stored: { [STORAGE_KEYS.custom]: JSON.stringify({ primary: "red;}", brand2: "#000000", brand3: "#000000" }) },
    });
    expect(style).toEqual({});
    expect(run({ stored: { [STORAGE_KEYS.custom]: "{not json" } }).style).toEqual({});
  });

  it("does not throw when storage is unavailable", () => {
    expect(run({ throwOnStorage: true }).attrs["data-theme"]).toBe("dark");
  });
});
