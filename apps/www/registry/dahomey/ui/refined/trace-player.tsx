"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";
import { formatMs, spanState, traceLength, type TraceSpan } from "@/components/dahomey/refined/screens-core";

export type TraceKind = "model" | "tool" | "retrieval" | "guard" | "output";

export type TraceStep = TraceSpan & {
  kind: TraceKind;
  title: string;
  /** One line under the title: the tool name, the model, the query. */
  detail?: string;
  /** What went in and what came out, shown when the step is open. */
  input?: string;
  output?: string;
  /** Nesting depth (a tool called by a model step is 1). */
  depth?: number;
  /** Tokens, for model steps. */
  tokens?: number;
  failed?: boolean;
};

const KIND = {
  model: { fr: "Modèle", en: "Model", ink: "var(--primary)" },
  tool: { fr: "Outil", en: "Tool", ink: "var(--brand-2)" },
  retrieval: { fr: "Recherche", en: "Retrieval", ink: "var(--brand-3)" },
  guard: { fr: "Contrôle", en: "Guard", ink: "var(--muted-foreground)" },
  output: { fr: "Réponse", en: "Output", ink: "var(--foreground)" },
} as const;

const TEXT = {
  fr: {
    play: "Lire",
    pause: "Pause",
    replay: "Rejouer",
    time: "Position dans l'exécution",
    steps: "Étapes de l'exécution",
    input: "Entrée",
    output: "Sortie",
    tokens: "jetons",
    running: "en cours",
    waiting: "en attente",
    done: "terminé",
    failed: "échec",
  },
  en: {
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    time: "Position in the run",
    steps: "Steps of the run",
    input: "Input",
    output: "Output",
    tokens: "tokens",
    running: "running",
    waiting: "waiting",
    done: "done",
    failed: "failed",
  },
};

/**
 * Plays back an agent run: each step on its own row (kind, title, detail) with a bar on a shared
 * time axis, and a playhead that sweeps the run at real speed (or faster). Steps light up as the
 * playhead reaches them; the open step shows what went in and what came out. Scrub with the
 * slider (arrows, Page keys, Home, End), Space plays and pauses, a row opens its step and moves
 * the playhead to its start. Rests off screen and in a hidden tab; under prefers-reduced-motion
 * it shows the finished run and nothing plays by itself.
 */
export function TracePlayer({
  steps,
  speed = 1,
  autoPlay = true,
  title,
  locale = "fr",
  className,
}: {
  steps: TraceStep[];
  /** Playback speed: 2 plays twice as fast. */
  speed?: number;
  autoPlay?: boolean;
  /** The run's name, above the rows. */
  title?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const onScreen = useOnScreen(ref, 0.25);
  const total = Math.max(1, traceLength(steps));
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(autoPlay);
  const [open, setOpen] = React.useState<string | null>(null);
  const shownTime = reduced && time === 0 && !playing ? total : time;

  React.useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  React.useEffect(() => {
    if (!playing || !onScreen || reduced) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = document.visibilityState === "visible" ? (now - last) * speed : 0;
      last = now;
      setTime((v) => {
        const next = v + dt;
        if (next >= total) {
          setPlaying(false);
          return total;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, onScreen, reduced, speed, total]);

  // The open step follows the playhead while it plays.
  const running = steps.filter((s) => spanState(s, shownTime).state === "running");
  const current = playing ? (running[running.length - 1]?.id ?? open) : open;
  const openStep = steps.find((s) => s.id === current) ?? null;

  const toggle = () => {
    if (time >= total) setTime(0);
    setPlaying((p) => !(p && time < total));
  };

  const ticks = React.useMemo(() => {
    const raw = total / 4;
    const unit = raw < 1000 ? 250 : raw < 5000 ? 1000 : raw < 20000 ? 5000 : 15000;
    const out: number[] = [];
    for (let v = 0; v <= total; v += unit) out.push(v);
    return out;
  }, [total]);

  return (
    <div
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
          e.preventDefault();
          toggle();
        }
      }}
      className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-3 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t.pause : time >= total ? t.replay : t.play}
          className={cn("grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground", FOCUS)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
            <path
              d={playing ? "M6 4v8M10 4v8" : time >= total ? "M12.5 8a4.5 4.5 0 1 1-1.3-3.2M12.5 3v2.6H9.9" : "M5.5 3.8v8.4L12 8z"}
              fill={!playing && time < total ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          {title ? <p className="truncate text-[13.5px] font-semibold">{title}</p> : null}
          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {formatMs(shownTime, locale)} / {formatMs(total, locale)}
          </p>
        </div>
        <input
          type="range"
          min={0}
          max={total}
          step={Math.max(1, Math.round(total / 200))}
          value={Math.round(shownTime)}
          aria-label={t.time}
          aria-valuetext={formatMs(shownTime, locale)}
          onChange={(e) => {
            setPlaying(false);
            setTime(Number(e.target.value));
          }}
          className="order-last h-1 w-full cursor-pointer accent-[var(--primary)] @[520px]:order-none @[520px]:w-[34%] @[520px]:max-w-[260px]"
        />
      </div>

      <div className="grid @[720px]:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <div className="relative min-w-0">
          {/* The time axis. */}
          <div aria-hidden="true" className="relative ml-[56%] h-7 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] @[520px]:ml-[40%]">
            {ticks.map((v) => (
              <span
                key={v}
                className="absolute top-2 -translate-x-1/2 font-mono text-[9.5px] whitespace-nowrap text-muted-foreground first:translate-x-0 last:-translate-x-full"
                style={{ left: `${(v / total) * 100}%` }}
              >
                {formatMs(v, locale)}
              </span>
            ))}
          </div>
          <ul aria-label={t.steps} className="relative py-1">
            {steps.map((s) => {
              const st = spanState(s, shownTime);
              const kind = KIND[s.kind];
              const on = current === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setOpen(s.id);
                      setPlaying(false);
                      setTime(s.start + 1);
                    }}
                    className={cn(
                      "grid w-full grid-cols-[56%_minmax(0,1fr)] items-center text-left outline-none focus-visible:bg-[var(--surface-2,var(--muted))] @[520px]:grid-cols-[40%_minmax(0,1fr)]",
                      on && "bg-[var(--surface-2,var(--muted))]",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2 py-1.5 pr-2" style={{ paddingLeft: 12 + (s.depth ?? 0) * 14 }}>
                      <span
                        aria-hidden="true"
                        className={cn("size-2 shrink-0 rotate-45", st.state === "waiting" && "opacity-30")}
                        style={{ backgroundColor: s.failed && st.state === "done" ? "var(--destructive)" : kind.ink }}
                      />
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block truncate text-[13px] leading-5 font-medium transition-colors motion-reduce:transition-none",
                            st.state === "waiting" && "text-muted-foreground",
                          )}
                        >
                          {s.title}
                        </span>
                        <span className="block truncate font-mono text-[10.5px] text-muted-foreground">
                          {kind[locale]}
                          {s.detail ? ` · ${s.detail}` : ""}
                        </span>
                      </span>
                      <span className="sr-only">, {s.failed && st.state === "done" ? t.failed : t[st.state]}</span>
                    </span>
                    <span aria-hidden="true" className="relative mr-3 h-5">
                      <span
                        className="absolute inset-y-[7px] rounded-[2px]"
                        style={{
                          left: `${(s.start / total) * 100}%`,
                          width: `max(3px, ${(s.duration / total) * 100}%)`,
                          backgroundColor: `color-mix(in oklab, ${kind.ink} 16%, transparent)`,
                        }}
                      />
                      <span
                        className="absolute inset-y-[7px] rounded-[2px]"
                        style={{
                          left: `${(s.start / total) * 100}%`,
                          width: `max(${st.ratio > 0 ? 3 : 0}px, ${((s.duration * st.ratio) / total) * 100}%)`,
                          backgroundColor: s.failed ? "var(--destructive)" : kind.ink,
                        }}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
            {/* The playhead. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 left-[56%] @[520px]:left-[40%]">
              <span className="absolute inset-y-0 w-px bg-foreground" style={{ left: `${(shownTime / total) * 100}%` }} />
            </span>
          </ul>
        </div>

        <aside
          aria-live={playing ? "off" : "polite"}
          className="min-h-[148px] border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-4 @[720px]:border-t-0 @[720px]:border-l"
        >
          {openStep ? (
            <div className="grid gap-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10.5px] tracking-[0.06em] uppercase" style={{ color: `color-mix(in oklab, ${KIND[openStep.kind].ink}, var(--foreground) 30%)` }}>
                    {KIND[openStep.kind][locale]}
                  </p>
                  <p className="text-[14px] font-semibold">{openStep.title}</p>
                </div>
                {spanState(openStep, shownTime).state === "done" && !openStep.failed ? <Rosette size={16} /> : null}
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                {formatMs(openStep.duration, locale)}
                {openStep.tokens ? ` · ${openStep.tokens.toLocaleString(locale === "fr" ? "fr-FR" : "en-US")} ${t.tokens}` : ""}
              </p>
              {openStep.input ? <Block label={t.input} text={openStep.input} /> : null}
              {openStep.output && spanState(openStep, shownTime).state === "done" ? <Block label={t.output} text={openStep.output} /> : null}
            </div>
          ) : (
            <p className="text-[13px] text-muted-foreground">
              {steps.length} · {formatMs(total, locale)}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

function Block({ label, text }: { label: string; text: string }) {
  return (
    <div className="grid gap-1">
      <span className="font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">{label}</span>
      <pre className="max-h-28 overflow-auto rounded-md bg-[var(--surface-2,var(--muted))] p-2.5 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap">{text}</pre>
    </div>
  );
}
