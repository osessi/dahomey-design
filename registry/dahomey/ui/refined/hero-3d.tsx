"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Bot3D, type Bot3DKind } from "@/components/dahomey/bot-3d/bot-3d";
import { ArrowRight, CornerTicks, FOCUS, Mark } from "@/components/dahomey/refined/refined-ui";

export type HeroBotState = "idle" | "listening" | "thinking" | "speaking";

const STATES: { id: HeroBotState; fr: string; en: string }[] = [
  { id: "idle", fr: "Au repos", en: "Idle" },
  { id: "listening", fr: "Écoute", en: "Listening" },
  { id: "thinking", fr: "Réfléchit", en: "Thinking" },
  { id: "speaking", fr: "Parle", en: "Speaking" },
];

/**
 * A hero built around a living 3D bot: on one side an eyebrow, a title, a sentence, two actions
 * and a line of facts; on the other the bot on a measured stage (hairline frame, corner ticks,
 * a crosshair that follows the pointer with its coordinates) and a control to switch what the
 * bot is doing. The bot follows the pointer and reacts to a click; one still frame under
 * prefers-reduced-motion. Stacks under 600 px of width.
 */
export function Hero3D({
  eyebrow,
  title,
  description,
  action,
  secondary,
  facts,
  bot = "capsule",
  botLabel = "Assistant",
  defaultState = "idle",
  locale = "fr",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Short facts under the actions. */
  facts?: string[];
  /** The bot's body. */
  bot?: Bot3DKind;
  /** The bot's name, said when it is clicked or focused. */
  botLabel?: string;
  defaultState?: HeroBotState;
  locale?: "fr" | "en";
  className?: string;
}) {
  const [state, setState] = React.useState<HeroBotState>(defaultState);
  const [cross, setCross] = React.useState<{ x: number; y: number } | null>(null);
  const id = React.useId();
  const stateLabel = locale === "fr" ? "Ce que fait l'assistant" : "What the assistant is doing";

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    setCross({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height });
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("@container w-full", className)}>
      <div className="grid items-center gap-10 @[600px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @[600px]:gap-8 @4xl:gap-12">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="inline-flex items-center gap-2 rounded-[4px] px-2 py-1 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)]">
              <span className="relative grid size-2 place-items-center" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--brand-3)_45%,transparent)] motion-safe:animate-ping" />
                <span className="size-1.5 rounded-full bg-[var(--brand-3)]" />
              </span>
              {eyebrow}
            </p>
          ) : null}
          <h1 id={`${id}-title`} className="mt-6 text-[clamp(34px,5.6cqi,68px)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
            {title}
          </h1>
          {description ? <p className="mt-5 max-w-[520px] text-[16px] leading-relaxed text-muted-foreground @3xl:text-[17.5px]">{description}</p> : null}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={action.href}
              className={cn(
                "group/cta inline-flex h-11 items-center gap-2.5 rounded-md bg-primary px-5 text-[14px] font-medium text-primary-foreground no-underline transition-[background-color,scale] duration-200 hover:bg-[color-mix(in_oklab,var(--primary),black_10%)] active:scale-[0.98] motion-reduce:transition-none",
                FOCUS,
              )}
            >
              {action.label}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none" />
            </a>
            {secondary ? (
              <a
                href={secondary.href}
                className={cn(
                  "inline-flex h-11 items-center rounded-md px-5 text-[14px] font-medium text-foreground no-underline shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] transition-colors duration-200 hover:bg-[var(--surface-1,var(--card))] motion-reduce:transition-none",
                  FOCUS,
                )}
              >
                {secondary.label}
              </a>
            ) : null}
          </div>
          {facts?.length ? (
            <ul className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
              {facts.map((f, i) => (
                <li key={f} className="flex items-center gap-3">
                  {i > 0 ? <Mark size={4} /> : null}
                  {f}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="min-w-0">
          <div
            className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]"
            onPointerMove={onMove}
            onPointerLeave={() => setCross(null)}
          >
            {/* The measured stage: a fine grid, centre marks and the pointer's crosshair. */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              {Array.from({ length: 9 }, (_, i) => (i + 1) * 10).map((v) => (
                <g key={v} stroke="color-mix(in srgb, var(--foreground) 5%, transparent)" strokeWidth="0.15" vectorEffect="non-scaling-stroke">
                  <line x1={v} y1="0" x2={v} y2="100" vectorEffect="non-scaling-stroke" />
                  <line x1="0" y1={v} x2="100" y2={v} vectorEffect="non-scaling-stroke" />
                </g>
              ))}
              <g stroke="color-mix(in srgb, var(--foreground) 26%, transparent)" strokeWidth="1" vectorEffect="non-scaling-stroke">
                <line x1="48" y1="50" x2="52" y2="50" vectorEffect="non-scaling-stroke" />
                <line x1="50" y1="48" x2="50" y2="52" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
            {cross ? (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0">
                <span className="absolute inset-x-0 h-px bg-[color-mix(in_oklab,var(--primary)_55%,transparent)]" style={{ top: `${cross.y * 100}%` }} />
                <span className="absolute inset-y-0 w-px bg-[color-mix(in_oklab,var(--primary)_55%,transparent)]" style={{ left: `${cross.x * 100}%` }} />
                <span
                  className="absolute rounded-[3px] bg-[var(--background)] px-1.5 py-0.5 font-mono text-[10px] text-foreground tabular-nums"
                  style={{ left: `calc(${cross.x * 100}% + 8px)`, top: `calc(${cross.y * 100}% + 8px)` }}
                >
                  {cross.x.toFixed(2)} · {cross.y.toFixed(2)}
                </span>
              </span>
            ) : null}
            <span aria-hidden="true" className="absolute top-3 left-3.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
              {botLabel}
            </span>
            <span aria-hidden="true" className="absolute top-3 right-3.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
              {STATES.find((s) => s.id === state)?.[locale]}
            </span>
            <span aria-hidden="true" className="absolute bottom-3 left-3.5 font-mono text-[10px] text-[var(--faint,var(--muted-foreground))] tabular-nums">
              0.00
            </span>
            <span aria-hidden="true" className="absolute right-3.5 bottom-3 font-mono text-[10px] text-[var(--faint,var(--muted-foreground))] tabular-nums">
              1.00
            </span>
            <div className="absolute inset-[12%] grid place-items-center">
              <Bot3DFit kind={bot} state={state} label={botLabel} />
            </div>
          </div>
          <div className="relative mt-3">
            <CornerTicks size={6} inset={-3} className="opacity-60" />
            <div role="radiogroup" aria-label={stateLabel} className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--surface-1,var(--card))] p-1 @md:grid-cols-4">
              {STATES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={state === s.id}
                  tabIndex={state === s.id ? 0 : -1}
                  onClick={() => setState(s.id)}
                  onKeyDown={(e) => {
                    const i = STATES.findIndex((x) => x.id === state);
                    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                    if (!d) return;
                    e.preventDefault();
                    const next = STATES[(i + d + STATES.length) % STATES.length];
                    setState(next.id);
                    (e.currentTarget.parentElement?.querySelector(`[data-state="${next.id}"]`) as HTMLButtonElement | null)?.focus();
                  }}
                  data-state={s.id}
                  className={cn(
                    "h-8 rounded-md text-[12.5px] font-medium transition-colors duration-200 motion-reduce:transition-none",
                    state === s.id ? "bg-[var(--surface-3,var(--accent))] text-foreground" : "text-muted-foreground hover:text-foreground",
                    FOCUS,
                  )}
                >
                  {s[locale]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The bot at the size of its box: measured, so the stage stays square at every width. */
function Bot3DFit({ kind, state, label }: { kind: Bot3DKind; state: HeroBotState; label: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize(Math.floor(Math.min(el.clientWidth, el.clientHeight)));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="grid size-full place-items-center">
      {size > 0 ? <Bot3D kind={kind} state={state} size={size} label={label} onClick={() => {}} /> : null}
    </div>
  );
}
