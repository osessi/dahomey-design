"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type Voice = {
  id: string;
  name: string;
  /** « Chaleureuse, posée ». */
  description?: string;
  /** « Français », « English (UK) ». */
  language?: string;
  /** The sample to listen to. */
  src: string;
};

/** The ring of a progress circle: the dash offset for a share 0..1 on a circle of radius r. */
export function ringOffset(share: number, r: number): number {
  const c = 2 * Math.PI * r;
  return c * (1 - Math.min(1, Math.max(0, share)));
}

/** Points the shared player at a sample. */
function load(player: HTMLAudioElement, src: string, onEnd: () => void) {
  player.src = src;
  player.onended = onEnd;
}

/**
 * Choose a voice by ear: each line has a play button with a ring that fills as the sample
 * plays; only one sample plays at a time (starting one stops the other), and leaving the page
 * stops it. Choosing is separate from listening: the lines are a radio group, the play buttons
 * say which voice they play and whether it is playing. Bars move while a sample plays (still
 * under prefers-reduced-motion).
 */
export function VoicePicker({
  voices,
  value,
  defaultValue,
  onValueChange,
  legend = "Voix de l'assistant",
  playLabel = (name: string) => `Écouter ${name}`,
  pauseLabel = (name: string) => `Arrêter ${name}`,
  name,
  className,
}: {
  voices: Voice[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  legend?: string;
  playLabel?: (name: string) => string;
  pauseLabel?: (name: string) => string;
  name?: string;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultValue ?? voices[0]?.id);
  const chosen = value ?? inner;
  const [playing, setPlaying] = React.useState<string | null>(null);
  const [share, setShare] = React.useState(0);
  const audio = React.useRef<HTMLAudioElement | null>(null);
  const frame = React.useRef(0);
  const auto = React.useId();
  const field = name ?? auto;

  const stop = React.useCallback(() => {
    cancelAnimationFrame(frame.current);
    const a = audio.current;
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
    setPlaying(null);
    setShare(0);
  }, []);

  // Stop and let go of the sample when the picker leaves the page.
  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      const a = audio.current;
      if (a) {
        a.pause();
        a.removeAttribute("src");
        a.load?.();
      }
    },
    [],
  );

  const play = (v: Voice) => {
    if (playing === v.id) return stop();
    stop();
    if (typeof Audio === "undefined") return;
    const a = audio.current ?? (audio.current = new Audio());
    load(a, v.src, stop);
    const tick = () => {
      if (a.duration) setShare(a.currentTime / a.duration);
      frame.current = requestAnimationFrame(tick);
    };
    setPlaying(v.id);
    Promise.resolve()
      .then(() => a.play())
      .then(() => (frame.current = requestAnimationFrame(tick)))
      .catch(() => setPlaying(null));
  };

  const choose = (id: string) => {
    if (value === undefined) setInner(id);
    onValueChange?.(id);
  };

  const R = 15;
  return (
    <fieldset className={cn("w-full min-w-0", className)}>
      <legend className="mb-3 text-[15px] font-semibold tracking-[-0.01em]">{legend}</legend>
      <style>{`@keyframes vp-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}`}</style>
      <ul className="grid gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
        {voices.map((v) => {
          const on = chosen === v.id;
          const live = playing === v.id;
          return (
            <li key={v.id} className={cn("flex items-center gap-3 bg-[var(--surface-1,var(--card))] py-2.5 pr-3 pl-2.5 transition-colors motion-reduce:transition-none", on && "bg-[color-mix(in_oklab,var(--primary)_7%,var(--surface-1,var(--card)))]")}>
              <button type="button" onClick={() => play(v)} aria-label={live ? pauseLabel(v.name) : playLabel(v.name)} aria-pressed={live} className={cn("relative grid size-10 shrink-0 place-items-center rounded-full text-foreground hover:bg-[var(--surface-2,var(--muted))]", FOCUS)}>
                <svg viewBox="0 0 40 40" aria-hidden="true" className="absolute inset-0 size-10 -rotate-90">
                  <circle cx={20} cy={20} r={R} fill="none" stroke="color-mix(in srgb, var(--foreground) 14%, transparent)" strokeWidth={2} />
                  <circle cx={20} cy={20} r={R} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={ringOffset(live ? share : 0, R)} />
                </svg>
                {live ? (
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="relative size-3.5">
                    <rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor" />
                    <rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="relative ml-0.5 size-3.5">
                    <path d="M4.5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.4 2.7a.6.6 0 0 0-.9.5z" fill="currentColor" />
                  </svg>
                )}
              </button>
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background">
                <input type="radio" name={field} value={v.id} checked={on} onChange={() => choose(v.id)} className="sr-only" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[14px] font-medium">
                    {v.name}
                    {v.language ? <span className="font-mono text-[10.5px] font-normal text-muted-foreground">{v.language}</span> : null}
                  </span>
                  {v.description ? <span className="block truncate text-[12.5px] text-muted-foreground">{v.description}</span> : null}
                </span>
                <span aria-hidden="true" className="flex h-5 items-center gap-[3px]">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className={cn("w-[3px] rounded-full", live ? "bg-primary motion-safe:animate-[vp-bar_.9s_ease-in-out_infinite]" : "bg-[color-mix(in_srgb,var(--foreground)_18%,transparent)]")}
                      style={{ height: [8, 14, 20, 12, 16][i], animationDelay: `${i * 0.12}s` }}
                    />
                  ))}
                </span>
                <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center">
                  {on ? <Rosette size={18} /> : <span className="size-4 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_28%,transparent)]" />}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
