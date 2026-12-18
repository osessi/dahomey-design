"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { gradientCss, gradientDeclaration, gradientTailwind, type GradientKind } from "@/components/dahomey/lumieres/gradient-core";
import { GRADIENT_PRESETS, MOODS, type GradientMood, type GradientPreset } from "@/components/dahomey/lumieres/gradient-presets";

type Filter = "all" | GradientMood;

const TEXT = {
  fr: {
    all: "Tous",
    kinds: { linear: "linéaire", radial: "radial", conic: "conique", mesh: "maillage" } as Record<GradientKind, string>,
    group: "Filtrer les dégradés",
    css: "CSS",
    tailwind: "Tailwind",
    copyCss: (n: string) => `Copier le CSS de « ${n} »`,
    copyTw: (n: string) => `Copier les classes Tailwind de « ${n} »`,
    copied: (n: string, what: string) => `${what} de « ${n} » copié`,
    pick: (n: string) => `Ouvrir « ${n} »`,
    done: "Copié",
    failed: "Copie refusée par le navigateur",
    count: (n: number) => `${n} dégradés`,
    light: "clair",
    dark: "sombre",
  },
  en: {
    all: "All",
    kinds: { linear: "linear", radial: "radial", conic: "conic", mesh: "mesh" } as Record<GradientKind, string>,
    group: "Filter gradients",
    css: "CSS",
    tailwind: "Tailwind",
    copyCss: (n: string) => `Copy the CSS of “${n}”`,
    copyTw: (n: string) => `Copy the Tailwind classes of “${n}”`,
    copied: (n: string, what: string) => `${what} of “${n}” copied`,
    pick: (n: string) => `Open “${n}”`,
    done: "Copied",
    failed: "The browser refused the copy",
    count: (n: number) => `${n} gradients`,
    light: "light",
    dark: "dark",
  },
};

const FILTERS: Filter[] = ["all", ...MOODS.map((m) => m.id)];

export type GradientGalleryProps = {
  presets?: GradientPreset[];
  /** Called when a swatch is chosen (to open it in an editor). Without it, swatches are not buttons. */
  onPick?: (preset: GradientPreset) => void;
  /** The slug shown as chosen. */
  selected?: string;
  /** Show the filter bar. */
  filters?: boolean;
  locale?: "fr" | "en";
  className?: string;
};

/**
 * A gallery of gradients with one-click copy: each swatch, its name and kind, and two buttons that
 * copy its CSS or its Tailwind classes. A filter bar (radio group) by kind and series. Copies are
 * announced to screen readers.
 */
export function GradientGallery({ presets = GRADIENT_PRESETS, onPick, selected, filters = true, locale = "fr", className }: GradientGalleryProps) {
  const t = TEXT[locale];
  const [filter, setFilter] = React.useState<Filter>("all");
  const [status, setStatus] = React.useState("");
  const [flash, setFlash] = React.useState<string | null>(null);
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const shown = presets.filter((p) => filter === "all" || p.mood === filter);
  const label = (f: Filter) => (f === "all" ? t.all : (MOODS.find((m) => m.id === f)?.label[locale] ?? f));

  const copy = async (key: string, text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlash(key);
      setStatus(message);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setFlash(null), 1600);
    } catch {
      setStatus(t.failed);
    }
  };

  const radios = React.useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = FILTERS.length;
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setFilter(FILTERS[next]);
    radios.current[next]?.focus();
  };

  return (
    <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4", className)}>
      {filters && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label={t.group} className="flex flex-wrap gap-1 rounded-full bg-surface-2 p-1">
            {FILTERS.map((f, i) => (
              <button
                key={f}
                ref={(el) => {
                  radios.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={filter === f}
                tabIndex={filter === f ? 0 : -1}
                onClick={() => setFilter(f)}
                onKeyDown={(e) => onKey(e, i)}
                className="h-7 rounded-full px-3 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-sm motion-reduce:transition-none"
              >
                {label(f)}
              </button>
            ))}
          </div>
          <p className="font-mono text-[11px] text-muted-foreground">{t.count(shown.length)}</p>
        </div>
      )}
      <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))]">
        {shown.map((p) => {
          const title = p.name[locale];
          const css = gradientCss(p.gradient);
          const swatch = (
            <span aria-hidden className="block aspect-[4/3] w-full rounded-[10px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none" style={{ background: css }} />
          );
          return (
            <li key={p.slug} className={cn("group grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 rounded-xl bg-surface-1 p-2 transition-colors", selected === p.slug && "ring-2 ring-ring")}>
              {onPick ? (
                <button type="button" onClick={() => onPick(p)} aria-label={t.pick(title)} aria-pressed={selected === p.slug} className="overflow-hidden rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {swatch}
                </button>
              ) : (
                swatch
              )}
              <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5 px-1">
                <div className="min-w-0 flex-1 basis-[7.5rem]">
                  <p className="truncate text-[13px] font-medium">{title}</p>
                  <p className="font-mono text-[10.5px] text-muted-foreground">
                    {t.kinds[p.gradient.kind]} · {p.tone === "light" ? t.light : t.dark}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {(
                    [
                      ["css", t.css, gradientDeclaration(p.gradient), t.copyCss(title)],
                      ["tw", t.tailwind, gradientTailwind(p.gradient), t.copyTw(title)],
                    ] as const
                  ).map(([kind, word, text, aria]) => (
                    <button
                      key={kind}
                      type="button"
                      aria-label={aria}
                      onClick={() => copy(`${p.slug}-${kind}`, text, t.copied(title, word))}
                      className="h-6 rounded-md bg-surface-2 px-1.5 font-mono text-[10.5px] text-muted-foreground outline-none transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                    >
                      {flash === `${p.slug}-${kind}` ? t.done : word}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
