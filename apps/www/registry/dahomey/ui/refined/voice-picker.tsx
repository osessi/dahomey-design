"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Rosette, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type Voice = {
  id: string;
  name: string;
  /** Language and accent, short: « Français · France ». */
  language: string;
  /** Two or three words on the voice: « posée », « chaleureuse ». */
  traits?: string[];
  /** A short sample to listen to. */
  sample?: string;
};

const TEXT = {
  fr: { label: "Voix de l'agent", listen: (n: string) => `Écouter ${n}`, stop: (n: string) => `Arrêter ${n}`, chosen: "Choisie", playing: (n: string) => `Lecture de ${n}`, stopped: "Lecture arrêtée" },
  en: { label: "Agent voice", listen: (n: string) => `Listen to ${n}`, stop: (n: string) => `Stop ${n}`, chosen: "Chosen", playing: (n: string) => `Playing ${n}`, stopped: "Playback stopped" },
};

const BARS = 18;

/**
 * A voice picker for a voice agent: each voice is a card with its name, language and traits, a
 * button to hear its sample and the radio that chooses it. One sample plays at a time (starting
 * one stops the other); a ring fills as it plays and the bars move with it; leaving the page
 * stops it. Radio group pattern: arrows move the choice, Space and Enter on the listen button
 * play. Under prefers-reduced-motion the bars stay still.
 */
export function VoicePicker({
  voices,
  value,
  defaultValue,
  onValueChange,
  label,
  locale = "fr",
  className,
}: {
  voices: Voice[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [inner, setInner] = React.useState(defaultValue ?? voices[0]?.id);
  const chosen = value ?? inner;
  const [playing, setPlaying] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");
  const audio = React.useRef<HTMLAudioElement | null>(null);
  const radios = React.useRef<(HTMLButtonElement | null)[]>([]);
  const ids = React.useId();

  const stop = React.useCallback(() => {
    const a = audio.current;
    if (a) {
      a.pause();
      a.src = "";
    }
    audio.current = null;
    setPlaying(null);
    setProgress(0);
  }, []);
  React.useEffect(() => stop, [stop]);

  const play = (v: Voice) => {
    if (playing === v.id) {
      stop();
      setAnnounce(t.stopped);
      return;
    }
    stop();
    if (!v.sample || typeof Audio === "undefined") return;
    const a = new Audio(v.sample);
    audio.current = a;
    a.addEventListener("timeupdate", () => a.duration && setProgress(a.currentTime / a.duration));
    a.addEventListener("ended", () => {
      if (audio.current === a) {
        setPlaying(null);
        setProgress(0);
      }
    });
    setPlaying(v.id);
    setAnnounce(t.playing(v.name));
    a.play().catch(() => {
      if (audio.current === a) setPlaying(null);
    });
  };

  const choose = (id: string) => {
    if (value === undefined) setInner(id);
    onValueChange?.(id);
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = voices.length;
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : null;
    if (next === null) return;
    e.preventDefault();
    choose(voices[next].id);
    radios.current[next]?.focus();
  };

  return (
    <div className={cn("@container text-foreground", className)}>
      <p id={`${ids}-l`} className="mb-2 font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
        {label ?? t.label}
      </p>
      <div role="radiogroup" aria-labelledby={`${ids}-l`} className="grid gap-2 @[46rem]:grid-cols-2">
        {voices.map((v, i) => {
          const on = chosen === v.id;
          const isPlaying = playing === v.id;
          const r = 15;
          const c = 2 * Math.PI * r;
          return (
            <div
              key={v.id}
              className={cn(
                "relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-3 transition-colors duration-200 motion-reduce:transition-none",
                on ? "bg-[var(--surface-2,var(--muted))] shadow-[inset_0_0_0_1.5px_var(--primary)]" : "bg-[var(--surface-1,var(--card))] hover:bg-[var(--surface-2,var(--muted))]",
              )}
            >
              <button
                type="button"
                aria-label={isPlaying ? t.stop(v.name) : t.listen(v.name)}
                aria-pressed={isPlaying}
                disabled={!v.sample}
                onClick={() => play(v)}
                className={cn("relative z-[1] grid size-10 place-items-center rounded-full bg-background text-foreground disabled:opacity-40", FOCUS)}
              >
                <svg aria-hidden="true" viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
                  <circle cx="18" cy="18" r={r} fill="none" stroke="color-mix(in srgb, var(--foreground) 12%, transparent)" strokeWidth="2" />
                  <circle cx="18" cy="18" r={r} fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray={c} strokeDashoffset={c * (1 - (isPlaying ? progress : 0))} strokeLinecap="round" />
                </svg>
                {isPlaying ? (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
                    <rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="ml-0.5 size-3.5">
                    <path d="M5 3.2l8 4.8-8 4.8z" fill="currentColor" />
                  </svg>
                )}
              </button>
              {/* The radio covers the card, under the listen button. */}
              <button
                ref={(el) => {
                  radios.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => choose(v.id)}
                onKeyDown={(e) => onKey(e, i)}
                aria-label={`${v.name}, ${v.language}${v.traits?.length ? `, ${v.traits.join(", ")}` : ""}`}
                className={cn("absolute inset-0 rounded-xl", FOCUS)}
              />
              <div className="pointer-events-none grid min-w-0 gap-0.5">
                <p className="flex items-center gap-2 text-[14.5px] font-semibold tracking-[-0.01em]">
                  <span className="truncate">{v.name}</span>
                  {on ? (
                    <span className="flex items-center gap-1 font-mono text-[10px] font-normal tracking-[0.04em] text-primary uppercase">
                      <Rosette size={12} />
                      {t.chosen}
                    </span>
                  ) : null}
                </p>
                <p className="truncate text-[12.5px] text-muted-foreground">
                  {v.language}
                  {v.traits?.length ? ` · ${v.traits.join(", ")}` : ""}
                </p>
              </div>
              <span aria-hidden="true" className="pointer-events-none hidden h-7 items-center gap-[2px] @[24rem]:flex">
                {Array.from({ length: BARS }, (_, b) => {
                  const base = 0.25 + 0.75 * Math.abs(Math.sin((b + 1) * 1.7 + v.id.length));
                  const lit = isPlaying && b / BARS <= progress;
                  return (
                    <span
                      key={b}
                      className={cn("w-[2px] rounded-full", lit ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]", isPlaying && !reduced && "animate-[dh-voice-bar_0.9s_ease-in-out_infinite_alternate]")}
                      style={{ height: `${Math.round(base * 100)}%`, animationDelay: `${-b * 0.11}s` }}
                    />
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {announce}
      </p>
      <style>{`@keyframes dh-voice-bar{from{transform:scaleY(.45)}to{transform:scaleY(1)}}`}</style>
    </div>
  );
}
