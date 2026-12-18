"use client";

/**
 * snapcn demo kit, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The preview of a snapcn composition on Dahomey's pages: Remotion's in-browser Player, looping,
// in the page's mode and live theme tokens. The catalogue unmounts previews off screen, so a
// composition only plays while it is visible. Under reduced motion it shows one settled frame.
import { Player } from "@remotion/player";
import { formatHex, parse } from "culori";
import { useMemo, useSyncExternalStore, type ComponentType } from "react";
import { SnapCnUIProvider, type SnapCnTheme } from "@/registry/dahomey/snapcn/lib";

type Mode = "dark" | "light";

/** Dahomey's rosette, filled, in a 0 0 100 100 box: the mark the logo scenes draw in place of the source's own. */
export const ROSETTE_PATH =
  "M63.78 16.74A15 15 0 0 1 83.26 36.22A15 15 0 0 1 83.26 63.78A15 15 0 0 1 63.78 83.26A15 15 0 0 1 36.22 83.26A15 15 0 0 1 16.74 63.78A15 15 0 0 1 16.74 36.22A15 15 0 0 1 36.22 16.74A15 15 0 0 1 63.78 16.74Z";
export const ROSETTE_LOGO = { width: 100, height: 100, shapes: [ROSETTE_PATH] } as const;

const TOKENS: Record<string, keyof SnapCnTheme> = {
  "--background": "background",
  "--foreground": "foreground",
  "--surface-1": "card",
  "--card-foreground": "cardForeground",
  "--popover": "popover",
  "--popover-foreground": "popoverForeground",
  "--primary": "primary",
  "--primary-foreground": "primaryForeground",
  "--secondary": "secondary",
  "--secondary-foreground": "secondaryForeground",
  "--muted": "muted",
  "--muted-foreground": "mutedForeground",
  "--accent": "accent",
  "--accent-foreground": "accentForeground",
  "--destructive": "destructive",
  "--ring": "ring",
};

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-preset", "style", "class"] });
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    motion.removeEventListener("change", onChange);
  };
}

/** The page's mode, its theme colours as hex (a composition mixes them in oklch), and its motion setting, as one string. */
function snapshot(): string {
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  const mode: Mode = attr === "light" || attr === "dark" ? attr : root.classList.contains("light") ? "light" : "dark";
  const probe = document.createElement("span");
  probe.style.display = "none";
  root.appendChild(probe);
  const theme: Partial<SnapCnTheme> = {};
  for (const [variable, key] of Object.entries(TOKENS)) {
    probe.style.color = `var(${variable})`;
    const hex = formatHex(parse(getComputedStyle(probe).color));
    if (hex) (theme as Record<string, string>)[key] = hex;
  }
  probe.remove();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return JSON.stringify({ mode, theme, reduced });
}

const SERVER = JSON.stringify({ mode: "dark", theme: {}, reduced: false });

function usePage(): { mode: Mode; theme: Partial<SnapCnTheme>; reduced: boolean } {
  const value = useSyncExternalStore(subscribe, snapshot, () => SERVER);
  return useMemo(() => JSON.parse(value), [value]);
}

type Props = Record<string, unknown>;

export function SnapPlayer({
  component,
  props,
  durationInFrames,
  fps,
  settleFrame,
  modeProp,
  themeProps,
  title,
}: {
  // A composition takes its own props.
  component: ComponentType<any>;
  props: Props;
  durationInFrames: number;
  fps: number;
  /** The frame shown still under reduced motion: the composition at rest. */
  settleFrame: number;
  /** The composition's own light/dark prop, when it has one. */
  modeProp?: string;
  /** Colour props of the composition fed with the page's live tokens: prop → theme key. */
  themeProps?: Record<string, keyof SnapCnTheme>;
  title: string;
}) {
  void title;
  const { mode, theme, reduced } = usePage();
  const Scene = useMemo(() => {
    function Scene({ __theme, __mode, ...rest }: Props & { __theme: Partial<SnapCnTheme>; __mode: Mode }) {
      const Composition = component;
      return (
        <SnapCnUIProvider theme={__theme} mode={__mode}>
          <Composition {...rest} />
        </SnapCnUIProvider>
      );
    }
    return Scene;
  }, [component]);
  const inputProps = useMemo(() => {
    const colours = Object.fromEntries(Object.entries(themeProps ?? {}).flatMap(([prop, key]) => (theme[key] ? [[prop, theme[key]]] : [])));
    return { ...props, ...colours, ...(modeProp ? { [modeProp]: mode } : {}), __theme: theme, __mode: mode };
  }, [props, themeProps, modeProp, mode, theme]);
  return (
    <Player
      key={reduced ? "still" : "live"}
      component={Scene}
      inputProps={inputProps}
      durationInFrames={durationInFrames}
      fps={fps}
      compositionWidth={1280}
      compositionHeight={720}
      style={{ width: "100%", aspectRatio: "16 / 9" }}
      initialFrame={reduced ? settleFrame : 0}
      autoPlay={!reduced}
      loop={!reduced}
      controls={false}
      clickToPlay={false}
      acknowledgeRemotionLicense
    />
  );
}
