"use client";

import { createContext, useContext, useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { onColor } from "./contrast";
import {
  DEFAULT_MODE,
  DEFAULT_PRESET,
  STORAGE_KEYS,
  isHex,
  isMode,
  isPresetId,
  type Mode,
  type Palette,
  type PresetId,
} from "./presets";

type ThemeContextValue = {
  mode: Mode;
  preset: PresetId;
  custom: Palette | null;
  setMode: (mode: Mode) => void;
  setPreset: (preset: PresetId) => void;
  setCustom: (palette: Palette | null) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// <html> is the source of truth: the inline head script sets it before
// hydration, and the setters below update it and localStorage together.
const CUSTOM_VARS = ["--primary", "--primary-foreground", "--brand-2", "--brand-3"] as const;
const SERVER_SNAPSHOT = `${DEFAULT_MODE}|${DEFAULT_PRESET}|||`;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  for (const listener of listeners) listener();
}

function getSnapshot() {
  const root = document.documentElement;
  const style = root.style;
  return [
    root.dataset.theme,
    root.dataset.preset,
    style.getPropertyValue("--primary"),
    style.getPropertyValue("--brand-2"),
    style.getPropertyValue("--brand-3"),
  ].join("|");
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode, quotas); the theme still applies.
  }
}

function applyCustom(palette: Palette | null) {
  const style = document.documentElement.style;
  if (!palette) {
    for (const name of CUSTOM_VARS) style.removeProperty(name);
    return;
  }
  style.setProperty("--primary", palette.primary);
  style.setProperty("--primary-foreground", onColor(palette.primary));
  style.setProperty("--brand-2", palette.brand2);
  style.setProperty("--brand-3", palette.brand3);
}

function setMode(mode: Mode) {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  store(STORAGE_KEYS.mode, mode);
  emit();
}

function setPreset(preset: PresetId) {
  document.documentElement.dataset.preset = preset;
  store(STORAGE_KEYS.preset, preset);
  // Picking a preset replaces any custom palette.
  applyCustom(null);
  store(STORAGE_KEYS.custom, null);
  emit();
}

function setCustom(palette: Palette | null) {
  if (palette && !(isHex(palette.primary) && isHex(palette.brand2) && isHex(palette.brand3))) {
    throw new Error("A custom palette needs three #rrggbb colours");
  }
  const normalised = palette && {
    primary: palette.primary.toLowerCase(),
    brand2: palette.brand2.toLowerCase(),
    brand3: palette.brand3.toLowerCase(),
  };
  applyCustom(normalised);
  store(STORAGE_KEYS.custom, normalised && JSON.stringify(normalised));
  emit();
}

function parse(snapshot: string): Pick<ThemeContextValue, "mode" | "preset" | "custom"> {
  const [mode, preset, primary, brand2, brand3] = snapshot.split("|");
  return {
    mode: isMode(mode) ? mode : DEFAULT_MODE,
    preset: isPresetId(preset) ? preset : DEFAULT_PRESET,
    custom: isHex(primary) && isHex(brand2) && isHex(brand3) ? { primary, brand2, brand3 } : null,
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The system's scheme, or null where it cannot be read. */
const systemMode = (): Mode | null => (typeof matchMedia === "function" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : null);

/**
 * Puts the stored choice (or the system's scheme when nothing is stored) back on <html>. The head
 * script already did before the first paint; this repairs it when React renders the document again
 * on the client (a hydration mismatch re-renders <html> with its server attributes).
 */
function restore() {
  const root = document.documentElement;
  const stored = read(STORAGE_KEYS.mode);
  const mode = isMode(stored) ? stored : systemMode();
  if (mode && root.dataset.theme !== mode) {
    root.dataset.theme = mode;
    root.style.colorScheme = mode;
  }
  const preset = read(STORAGE_KEYS.preset);
  if (isPresetId(preset) && root.dataset.preset !== preset) root.dataset.preset = preset;
  try {
    const custom = JSON.parse(read(STORAGE_KEYS.custom) ?? "null");
    if (custom && isHex(custom.primary) && isHex(custom.brand2) && isHex(custom.brand3) && !root.style.getPropertyValue("--primary")) applyCustom(custom);
  } catch {
    // A broken stored palette is ignored, as the head script does.
  }
  emit();
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useLayoutEffect(() => {
    restore();
    // With nothing stored, the site follows the system scheme, live.
    if (typeof matchMedia !== "function") return;
    const media = matchMedia("(prefers-color-scheme: light)");
    const follow = () => {
      if (!isMode(read(STORAGE_KEYS.mode))) restore();
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);
  const value = useMemo(() => ({ ...parse(snapshot), setMode, setPreset, setCustom }), [snapshot]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
