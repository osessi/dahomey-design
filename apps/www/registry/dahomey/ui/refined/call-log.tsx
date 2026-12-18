"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Initials, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";
import { formatWait } from "@/components/dahomey/refined/screens-core";

export type CallTurn = { /** Seconds from the start of the call. */ at: number; speaker: "agent" | "caller"; text: string };
export type Call = {
  id: string;
  contact: string;
  number?: string;
  direction: "in" | "out" | "missed";
  /** When, said short: « 09:42 », « hier ». */
  when: string;
  /** Seconds. */
  duration: number;
  /** What came of it: « RDV pris », « À rappeler ». */
  outcome?: string;
  summary?: string;
  transcript?: CallTurn[];
  /** A recording to play; without it, the transcript plays on a clock. */
  audioSrc?: string;
};

const TEXT = {
  fr: {
    calls: "Appels",
    all: "Tous",
    missed: "Manqués",
    in: "Entrant",
    out: "Sortant",
    missedOne: "Manqué",
    agent: "Agent",
    summary: "Résumé",
    transcript: "Transcription",
    play: "Écouter",
    pause: "Pause",
    position: "Position dans l'appel",
    find: "Chercher dans la transcription",
    noTranscript: "Pas de transcription pour cet appel.",
    speed: "Vitesse",
  },
  en: {
    calls: "Calls",
    all: "All",
    missed: "Missed",
    in: "Inbound",
    out: "Outbound",
    missedOne: "Missed",
    agent: "Agent",
    summary: "Summary",
    transcript: "Transcript",
    play: "Listen",
    pause: "Pause",
    position: "Position in the call",
    find: "Search the transcript",
    noTranscript: "No transcript for this call.",
    speed: "Speed",
  },
};

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The index of the turn being said at `time` (the last one started), or -1 before the first. */
export function turnAt(turns: CallTurn[], time: number): number {
  let found = -1;
  turns.forEach((t, i) => {
    if (t.at <= time) found = i;
  });
  return found;
}

/**
 * The calls of a phone agent or a support line: the list on one side (direction, contact,
 * time, length, outcome; all or missed only), the chosen call on the other with its summary and
 * a transcript that plays: the turn being said is marked and kept in view, a click on a turn
 * jumps there, a search highlights the words. With a recording it follows the audio; without,
 * a clock plays the transcript. Under prefers-reduced-motion the transcript does not scroll by
 * itself.
 */
export function CallLog({
  calls,
  agentName,
  defaultSelected,
  locale = "fr",
  className,
}: {
  calls: Call[];
  agentName?: string;
  defaultSelected?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const uid = React.useId();
  const reduced = useReducedMotionPref();
  const [filter, setFilter] = React.useState<"all" | "missed">("all");
  const [selected, setSelected] = React.useState(defaultSelected ?? calls.find((c) => c.transcript?.length)?.id ?? calls[0]?.id);
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const [find, setFind] = React.useState("");
  const audio = React.useRef<HTMLAudioElement>(null);
  const turnRefs = React.useRef<(HTMLLIElement | null)[]>([]);
  const listRef = React.useRef<HTMLOListElement>(null);

  const list = calls.filter((c) => filter === "all" || c.direction === "missed");
  const call = calls.find((c) => c.id === selected) ?? calls[0];
  const turns = call?.transcript ?? [];
  const current = turnAt(turns, time);

  const choose = (id: string) => {
    setSelected(id);
    setTime(0);
    setPlaying(false);
  };

  // The clock, when there is no recording.
  React.useEffect(() => {
    if (!playing || call?.audioSrc) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = document.visibilityState === "visible" ? ((now - last) / 1000) * speed : 0;
      last = now;
      setTime((v) => {
        if (v + dt >= (call?.duration ?? 0)) {
          setPlaying(false);
          return call?.duration ?? 0;
        }
        return v + dt;
      });
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, call, speed]);

  React.useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.playbackRate = speed;
    if (playing) void a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [playing, speed, call?.audioSrc]);

  // Keep the turn being said in view, inside the transcript only.
  React.useEffect(() => {
    if (!playing || reduced || current < 0) return;
    const el = turnRefs.current[current];
    const box = listRef.current;
    if (!el || !box) return;
    const top = el.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: top - 12, behavior: "smooth" });
  }, [current, playing, reduced]);

  const seek = (s: number) => {
    setTime(s);
    if (audio.current) audio.current.currentTime = s;
  };

  const mark = (text: string) => {
    const q = find.trim().toLowerCase();
    if (!q) return text;
    const parts: React.ReactNode[] = [];
    let at = 0;
    const low = text.toLowerCase();
    for (let i = low.indexOf(q); i >= 0; i = low.indexOf(q, i + q.length)) {
      parts.push(
        text.slice(at, i),
        <mark key={i} className="rounded-[2px] bg-[color-mix(in_srgb,var(--primary)_28%,transparent)] text-inherit">
          {text.slice(i, i + q.length)}
        </mark>,
      );
      at = i + q.length;
    }
    parts.push(text.slice(at));
    return parts;
  };

  return (
    <div className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <div className="grid @[760px]:grid-cols-[300px_minmax(0,1fr)]">
        <section aria-labelledby={`${uid}-calls`} className="border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-2 @[760px]:border-r @[760px]:border-b-0">
          <div className="flex items-center justify-between gap-2 px-1.5 py-1">
            <h3 id={`${uid}-calls`} className="text-[13.5px] font-semibold">
              {t.calls}
            </h3>
            <div role="group" aria-label={t.calls} className="flex gap-0.5 rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
              {(["all", "missed"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn("h-6 rounded-md px-2 text-[12px]", FOCUS, filter === f ? "bg-[var(--surface-1,var(--card))] font-medium" : "text-muted-foreground")}
                >
                  {t[f]}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-1 grid max-h-[220px] gap-px overflow-auto @[760px]:max-h-none">
            {list.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={c.id === call?.id ? "true" : undefined}
                  onClick={() => choose(c.id)}
                  className={cn(
                    "grid w-full grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-lg px-2 py-2 text-left",
                    FOCUS,
                    c.id === call?.id ? "bg-[var(--surface-2,var(--muted))]" : "hover:bg-[var(--surface-2,var(--muted))]",
                  )}
                >
                  <Direction d={c.direction} />
                  <span className="min-w-0">
                    <span className={cn("block truncate text-[13px] font-medium", c.direction === "missed" && "text-destructive")}>{c.contact}</span>
                    <span className="block truncate font-mono text-[10.5px] text-muted-foreground">
                      {c.direction === "in" ? t.in : c.direction === "out" ? t.out : t.missedOne}
                      {c.outcome ? ` · ${c.outcome}` : ""}
                    </span>
                  </span>
                  <span className="text-right font-mono text-[10.5px] leading-tight text-muted-foreground tabular-nums">
                    {c.when}
                    <br />
                    {c.duration ? mmss(c.duration) : "—"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {call ? (
          <section aria-labelledby={`${uid}-call`} className="grid min-w-0 content-start gap-3 p-4">
            <div className="flex items-center gap-3">
              <Initials name={call.contact} size={36} />
              <div className="min-w-0 flex-1">
                <h3 id={`${uid}-call`} className="truncate text-[15px] font-semibold">
                  {call.contact}
                </h3>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {call.number ? `${call.number} · ` : ""}
                  {call.when} · {formatWait(call.duration)}
                </p>
              </div>
              {call.outcome ? (
                <span className="rounded-md bg-[var(--surface-2,var(--muted))] px-2 py-1 font-mono text-[10.5px] tracking-[0.04em] uppercase">{call.outcome}</span>
              ) : null}
            </div>

            {call.summary ? (
              <div>
                <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.summary}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed">{call.summary}</p>
              </div>
            ) : null}

            {turns.length ? (
              <>
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] p-2">
                  {call.audioSrc ? (
                    <audio ref={audio} src={call.audioSrc} preload="metadata" onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onEnded={() => setPlaying(false)} />
                  ) : null}
                  <button
                    type="button"
                    onClick={() => (time >= call.duration ? (seek(0), setPlaying(true)) : setPlaying((p) => !p))}
                    aria-label={playing ? t.pause : t.play}
                    className={cn("grid size-8 place-items-center rounded-md bg-primary text-primary-foreground", FOCUS)}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                      <path
                        d={playing ? "M6 4v8M10 4v8" : "M5.5 3.8v8.4L12 8z"}
                        fill={playing ? "none" : "currentColor"}
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{mmss(time)}</span>
                  <div className="relative h-8 min-w-[120px] flex-1">
                    {/* Each turn as a tick on the track, coloured by who speaks. */}
                    <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2">
                      {turns.map((tn, i) => (
                        <span
                          key={i}
                          className="absolute top-0 h-full w-[2px] rounded-full"
                          style={{
                            left: `${(tn.at / Math.max(1, call.duration)) * 100}%`,
                            backgroundColor: tn.speaker === "agent" ? "var(--primary)" : "color-mix(in srgb, var(--foreground) 40%, transparent)",
                            opacity: i <= current ? 1 : 0.45,
                          }}
                        />
                      ))}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={call.duration}
                      step={1}
                      value={Math.round(time)}
                      aria-label={t.position}
                      aria-valuetext={`${mmss(time)} / ${mmss(call.duration)}`}
                      onChange={(e) => seek(Number(e.target.value))}
                      className="relative size-full cursor-pointer appearance-none bg-transparent accent-[var(--primary)] [&::-webkit-slider-runnable-track]:h-px [&::-webkit-slider-runnable-track]:bg-[color-mix(in_srgb,var(--foreground)_25%,transparent)] [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-[11px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground"
                    />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{mmss(call.duration)}</span>
                  <button
                    type="button"
                    aria-label={`${t.speed} ${speed}×`}
                    onClick={() => setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))}
                    className={cn("h-7 rounded-md px-1.5 font-mono text-[11px]", FOCUS)}
                  >
                    {speed}×
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.transcript}</p>
                  <input
                    type="search"
                    value={find}
                    onChange={(e) => setFind(e.target.value)}
                    aria-label={t.find}
                    placeholder={t.find}
                    className="h-7 w-[46%] max-w-[220px] rounded-md bg-[var(--surface-2,var(--muted))] px-2 text-[12px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <ol ref={listRef} aria-label={t.transcript} className="relative grid max-h-[260px] gap-1 overflow-auto pr-1">
                  {turns.map((tn, i) => {
                    const on = i === current;
                    return (
                      <li
                        key={i}
                        ref={(el) => {
                          turnRefs.current[i] = el;
                        }}
                        aria-current={on ? "true" : undefined}
                        className={cn("grid grid-cols-[44px_minmax(0,1fr)] gap-x-2 rounded-lg px-2 py-1.5", on && "bg-[var(--surface-2,var(--muted))]")}
                      >
                        <button
                          type="button"
                          onClick={() => seek(tn.at)}
                          className={cn("h-5 rounded font-mono text-[10.5px] text-muted-foreground tabular-nums hover:text-foreground", FOCUS)}
                        >
                          {mmss(tn.at)}
                        </button>
                        <p className={cn("text-[13px] leading-relaxed", i > current && playing && "text-muted-foreground")}>
                          <span
                            className={cn(
                              "mr-1.5 font-mono text-[10.5px] tracking-[0.04em] uppercase",
                              tn.speaker === "agent" ? "text-[color-mix(in_oklab,var(--primary),var(--foreground)_30%)]" : "text-muted-foreground",
                            )}
                          >
                            {tn.speaker === "agent" ? (agentName ?? t.agent) : call.contact.split(" ")[0]}
                          </span>
                          {mark(tn.text)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <p className="text-[13px] text-muted-foreground">{t.noTranscript}</p>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}

function Direction({ d }: { d: Call["direction"] }) {
  const path = d === "in" ? "M11 5 5 11M5 6.5V11h4.5" : d === "out" ? "M5 11l6-6M6.5 5H11v4.5" : "M4 6l4 4 4-4M4 11h8";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-7 place-items-center rounded-full",
        d === "missed" ? "bg-[color-mix(in_srgb,var(--destructive)_14%,transparent)] text-destructive" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground",
      )}
    >
      <svg viewBox="0 0 16 16" className="size-3.5">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
