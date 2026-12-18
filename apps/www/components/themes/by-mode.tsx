import type { CSSProperties, ReactNode } from "react";
import type { Mode, Palette } from "@/lib/theme/presets";

/*
 * Values that depend on the site's light/dark mode are rendered for both modes
 * and picked by CSS from <html data-theme> (themes.css), which the head script
 * sets before the first paint. React's first render only knows the default
 * mode, so deriving them in JS would show the wrong values until hydration.
 */

/** A palette per mode. A forced preview passes the same palette twice. */
export type ModePalettes = Record<Mode, Palette>;

/** Both texts, one per mode; a single one when they match. */
export function ByMode({ light, dark }: { light: ReactNode; dark: ReactNode }) {
  if (light === dark) return <>{light}</>;
  return (
    <>
      <span className="dh-only-light">{light}</span>
      <span className="dh-only-dark">{dark}</span>
    </>
  );
}

/** Style for `.dh-mode-bg`: the background follows the site's mode. */
export function modeBg(light: string, dark: string, ink?: { light: string; dark: string }): CSSProperties {
  return {
    "--mb-l": light,
    "--mb-d": dark,
    ...(ink && { "--mi-l": ink.light, "--mi-d": ink.dark }),
  } as CSSProperties;
}

/** The site's mode right now, read from <html> (for event handlers). */
export function currentMode(): Mode {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}
