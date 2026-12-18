"use client";

import { useEffect, useRef, useState } from "react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import type { Palette } from "@/lib/theme/presets";
import { cn } from "@/lib/utils";
import { ByMode, currentMode, modeBg, type ModePalettes } from "./by-mode";

const ROLES: { key: keyof Palette; label: string }[] = [
  { key: "primary", label: "Primaire" },
  { key: "brand2", label: "Secondaire" },
  { key: "brand3", label: "Tertiaire" },
];

/** The three colours of a theme, in the site's mode; a click copies the hex value. */
export function PaletteStrip({ palettes, name, className }: { palettes: ModePalettes; name: string; className?: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(key: keyof Palette) {
    const value = palettes[currentMode()][key];
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1600);
    } catch {
      // Clipboard refused: the value stays readable on the chip.
    }
  }

  return (
    <div className={cn("grid grid-cols-3 gap-1.5", className)}>
      {ROLES.map(({ key, label }) => {
        const { light, dark } = { light: palettes.light[key], dark: palettes.dark[key] };
        const done = copied !== null && (copied === light || copied === dark);
        return (
          <button
            key={key}
            type="button"
            onClick={() => copy(key)}
            className="flex min-w-0 cursor-pointer items-center gap-2 rounded-md bg-surface-2 p-1.5 text-left transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <i className="dh-mode-bg block size-6 shrink-0 rounded-[5px]" style={modeBg(light, dark)} />
            <span className="sr-only">Copier</span>{" "}
            <span className="grid min-w-0 leading-tight">
              <span className="truncate text-[10.5px] text-[var(--faint)]">{done ? "Copié" : label}</span>{" "}
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-foreground">
                <ByMode light={light} dark={dark} />
                {done && <VerifiedBadge size={11} />}
              </span>
            </span>{" "}
            <span className="sr-only">({name})</span>
          </button>
        );
      })}
      <span className="sr-only" role="status">
        {copied ? `${copied} copié` : ""}
      </span>
    </div>
  );
}
