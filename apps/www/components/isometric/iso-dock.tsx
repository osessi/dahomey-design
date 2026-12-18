"use client";

import { useCallback, useEffect, useState } from "react";
import { Segmented } from "@/components/home/segmented";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { ISO_STYLES, ISO_STYLE_LABELS, type IsoStyle } from "@/registry/dahomey/ui/isometric/types";

export type Look = {
  variant: IsoStyle;
  strokeWidth: number;
  size: "s" | "m" | "l";
  mirror: boolean;
  /** A custom accent, or null for the theme's primary. */
  color: string | null;
};

export const DEFAULT_LOOK: Look = { variant: "stroke", strokeWidth: 1.25, size: "m", mirror: false, color: null };

const LOOK_KEY = "dahomey-iso-look";

/** The look of the drawings, kept for the visit: the catalogue and the figure pages share it. */
export function useIsoLook(): [Look, (look: Look) => void] {
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LOOK_KEY);
      if (raw) setLook({ ...DEFAULT_LOOK, ...(JSON.parse(raw) as Partial<Look>) }); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the browser after hydration
    } catch {
      // Storage refused: the default look.
    }
  }, []);
  const update = useCallback((next: Look) => {
    setLook(next);
    try {
      sessionStorage.setItem(LOOK_KEY, JSON.stringify(next));
    } catch {
      // Private mode: the look lasts for the page.
    }
  }, []);
  return [look, update];
}

const STYLE_OPTIONS = ISO_STYLES.map((value) => ({ value, label: ISO_STYLE_LABELS[value] }));
const SIZE_OPTIONS = [
  { value: "s", label: "S", title: "Petites cartes" },
  { value: "m", label: "M", title: "Cartes moyennes" },
  { value: "l", label: "L", title: "Grandes cartes" },
] as const;

const chip =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs text-muted-foreground outline-none transition-colors duration-200 hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground motion-reduce:transition-none";

/** The floating dock at the bottom of the catalogue: style, stroke, size, orientation, colour, theme, reset. */
export function IsoDock({ look, onChange }: { look: Look; onChange: (look: Look) => void }) {
  const { mode, setMode } = useTheme();
  const set = (patch: Partial<Look>) => onChange({ ...look, ...patch });
  const changed = JSON.stringify(look) !== JSON.stringify(DEFAULT_LOOK);

  return (
    <div className="pointer-events-none sticky bottom-3 z-30 mt-8 flex justify-center">
      <div
        role="group"
        aria-label="Apparence des dessins"
        data-testid="iso-dock"
        className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-[14px] bg-(--panel) p-1.5"
      >
        <Segmented label="Style" options={STYLE_OPTIONS} value={look.variant} onChange={(variant) => set({ variant })} className="shrink-0 whitespace-nowrap" />
        <label className="flex h-8 shrink-0 items-center gap-2 rounded-md bg-surface-2 px-2.5 text-xs text-muted-foreground">
          Trait
          <input
            type="range"
            min={0.75}
            max={2.5}
            step={0.25}
            value={look.strokeWidth}
            onChange={(e) => set({ strokeWidth: Number(e.target.value) })}
            aria-label="Épaisseur du trait"
            className="w-20 accent-[var(--primary)]"
          />
          <span className="w-7 font-mono text-[11px] text-foreground">{look.strokeWidth.toFixed(2)}</span>
        </label>
        <Segmented label="Taille des cartes" options={SIZE_OPTIONS} value={look.size} onChange={(size) => set({ size })} mono className="shrink-0" />
        <button type="button" aria-pressed={look.mirror} onClick={() => set({ mirror: !look.mirror })} className={cn(chip, "bg-surface-2")} title="Retourner le dessin">
          <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18M8 7 3 17h5zM16 7l5 10h-5z" />
          </svg>
          Miroir
        </button>
        <span className="flex h-8 shrink-0 items-center gap-1 rounded-md bg-surface-2 p-[3px] text-xs">
          <button type="button" aria-pressed={look.color === null} onClick={() => set({ color: null })} className={cn(chip, "h-[26px] rounded-sm px-2")}>
            Thème
          </button>
          <label
            className={cn(
              chip,
              "relative h-[26px] rounded-sm px-2 focus-within:ring-2 focus-within:ring-ring",
              look.color !== null && "bg-surface-3 text-foreground",
            )}
          >
            <span className="size-3.5 rounded-full" style={{ background: look.color ?? "var(--primary)" }} />
            Couleur
            <input
              type="color"
              value={look.color ?? "#c4521a"}
              onChange={(e) => set({ color: e.target.value })}
              aria-label="Couleur d'accent"
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </span>
        <button
          type="button"
          onClick={() => setMode(mode === "dark" ? "light" : "dark")}
          aria-label={mode === "dark" ? "Passer en clair" : "Passer en sombre"}
          title={mode === "dark" ? "Passer en clair" : "Passer en sombre"}
          className={cn(chip, "w-8 justify-center bg-surface-2 px-0")}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {mode === "dark" ? <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
          </svg>
        </button>
        <button type="button" onClick={() => onChange(DEFAULT_LOOK)} disabled={!changed} className={cn(chip, "bg-surface-2 disabled:cursor-default disabled:opacity-50")}>
          Réinitialiser
        </button>
      </div>
    </div>
  );
}
