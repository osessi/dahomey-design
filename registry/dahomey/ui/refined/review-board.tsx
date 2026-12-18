"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { reviewReducer, type Locale, type ReviewDecision } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Rosette, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type ReviewItem = {
  id: string;
  title: string;
  /** A short line under the title: the level, the source. */
  meta?: string;
  /** The body of the proposal: text, a preview. */
  body: React.ReactNode;
  tags?: string[];
};

const TEXT = {
  fr: {
    board: "Propositions à trier",
    keep: "Retenir",
    discard: "Écarter",
    undo: "Annuler",
    kept: "Retenues",
    discarded: "Écartées",
    progress: (i: number, n: number) => `${Math.min(i + 1, n)} sur ${n}`,
    done: "Tout est trié",
    doneLead: (k: number, d: number) => `${k} retenue${k > 1 ? "s" : ""}, ${d} écartée${d > 1 ? "s" : ""}.`,
    restart: "Recommencer",
    keys: "Raccourcis : R ou flèche droite pour retenir, E ou flèche gauche pour écarter, Z pour annuler.",
    decided: (title: string, d: ReviewDecision) => `« ${title} » ${d === "keep" ? "retenue" : "écartée"}`,
    undone: "Dernier choix annulé",
    empty: "Rien pour l'instant",
  },
  en: {
    board: "Proposals to review",
    keep: "Keep",
    discard: "Discard",
    undo: "Undo",
    kept: "Kept",
    discarded: "Discarded",
    progress: (i: number, n: number) => `${Math.min(i + 1, n)} of ${n}`,
    done: "All reviewed",
    doneLead: (k: number, d: number) => `${k} kept, ${d} discarded.`,
    restart: "Start over",
    keys: "Shortcuts: K or Right arrow to keep, D or Left arrow to discard, Z to undo.",
    decided: (title: string, d: ReviewDecision) => `“${title}” ${d === "keep" ? "kept" : "discarded"}`,
    undone: "Last choice undone",
    empty: "Nothing yet",
  },
};

/**
 * A board to review a week's proposals one at a time: the current card on top of the pile, two
 * actions (keep, discard) that send it right or left, an undo, and the two piles filling up on
 * the side. Keyboard: with the board focused, R / K or Right keeps, E / D or Left discards, Z
 * undoes. Each choice is announced. At the end, a summary and the lists you can still change by
 * undoing.
 */
export function ReviewBoard({
  items,
  onChange,
  onDone,
  locale = "fr",
  className,
}: {
  items: ReviewItem[];
  /** Every decision so far, after each change. */
  onChange?: (decisions: { id: string; decision: ReviewDecision }[]) => void;
  onDone?: (decisions: { id: string; decision: ReviewDecision }[]) => void;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [state, dispatch] = React.useReducer(reviewReducer, { index: 0, decisions: [] });
  const [announce, setAnnounce] = React.useState("");
  const [last, setLast] = React.useState<ReviewDecision>("keep");
  const board = React.useRef<HTMLDivElement>(null);
  const ids = React.useId();
  const current = items[state.index];
  const kept = state.decisions.filter((d) => d.decision === "keep").map((d) => items.find((i) => i.id === d.id)!);
  const discarded = state.decisions.filter((d) => d.decision === "discard").map((d) => items.find((i) => i.id === d.id)!);
  const done = state.index >= items.length;

  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onChange?.(state.decisions);
    if (state.index >= items.length && items.length) onDone?.(state.decisions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const decide = (decision: ReviewDecision) => {
    if (!current) return;
    setLast(decision);
    dispatch({ type: "decide", id: current.id, decision });
    setAnnounce(t.decided(current.title, decision));
  };
  const undo = () => {
    if (!state.decisions.length) return;
    dispatch({ type: "undo" });
    setAnnounce(t.undone);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget && (e.target as HTMLElement).tagName !== "BUTTON") return;
    const k = e.key.toLowerCase();
    if (k === "arrowright" || k === "r" || k === "k") decide("keep");
    else if (k === "arrowleft" || k === "e" || k === "d") decide("discard");
    else if (k === "z" || (k === "backspace" && state.decisions.length)) undo();
    else return;
    e.preventDefault();
  };
  const out = (d: ReviewDecision) => (reduced ? { opacity: 0 } : { opacity: 0, x: d === "keep" ? 160 : -160, rotate: d === "keep" ? 6 : -6, transition: { duration: 0.32, ease: [0.4, 0, 0.2, 1] as const } });

  return (
    <div className={cn("@container grid gap-4 text-foreground", className)}>
      <div className="grid gap-4 @[46rem]:grid-cols-[minmax(0,1fr)_15rem]">
        <div
          ref={board}
          tabIndex={0}
          role="group"
          aria-roledescription={locale === "fr" ? "pile de cartes" : "card pile"}
          aria-label={t.board}
          aria-describedby={`${ids}-keys`}
          onKeyDown={onKey}
          className={cn("relative grid min-h-[340px] rounded-xl bg-[var(--surface-1,var(--card))] p-4 @[30rem]:p-5", FOCUS)}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">{done ? t.done : t.progress(state.index, items.length)}</p>
            <div aria-hidden="true" className="flex gap-0.5">
              {items.map((it, i) => {
                const d = state.decisions[i]?.decision;
                return <span key={it.id} className={cn("h-1 w-3 rounded-full", d === "keep" ? "bg-primary" : d === "discard" ? "bg-[color-mix(in_srgb,var(--foreground)_35%,transparent)]" : i === state.index ? "bg-foreground" : "bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]")} />;
              })}
            </div>
          </div>

          <div className="relative grid">
            {/* The cards under the top one, as edges. */}
            {!done ? (
              <>
                {items[state.index + 2] ? <span aria-hidden="true" className="absolute inset-x-6 -bottom-3 h-6 rounded-b-xl bg-[var(--surface-3,var(--muted))]" /> : null}
                {items[state.index + 1] ? <span aria-hidden="true" className="absolute inset-x-3 -bottom-1.5 h-6 rounded-b-xl bg-[var(--surface-2,var(--muted))]" /> : null}
              </>
            ) : null}
            <AnimatePresence mode="popLayout" initial={false} custom={last}>
              {current ? (
                <motion.article
                  key={current.id}
                  custom={last}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
                  exit="exit"
                  variants={{ exit: (d: ReviewDecision) => out(d) }}
                  transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
                  aria-labelledby={`${ids}-title-${current.id}`}
                  className="relative grid content-start gap-3 rounded-xl bg-background p-5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]"
                >
                  <div className="grid gap-1">
                    {current.meta ? <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{current.meta}</p> : null}
                    <h3 id={`${ids}-title-${current.id}`} className="text-[18px] leading-snug font-semibold tracking-[-0.02em]">
                      {current.title}
                    </h3>
                  </div>
                  <div className="text-[14px] leading-relaxed text-muted-foreground">{current.body}</div>
                  {current.tags?.length ? (
                    <p className="flex flex-wrap gap-1.5">
                      {current.tags.map((x) => (
                        <span key={x} className="rounded bg-[var(--surface-2,var(--muted))] px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                          {x}
                        </span>
                      ))}
                    </p>
                  ) : null}
                </motion.article>
              ) : (
                <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid min-h-[200px] place-items-center rounded-xl bg-background p-6 text-center">
                  <div className="grid justify-items-center gap-2">
                    <Rosette size={30} />
                    <p className="text-[17px] font-semibold tracking-[-0.02em]">{t.done}</p>
                    <p className="text-[13.5px] text-muted-foreground">{t.doneLead(kept.length, discarded.length)}</p>
                    <button type="button" onClick={() => dispatch({ type: "reset" })} className={cn("mt-2 h-9 rounded-lg bg-[var(--surface-2,var(--muted))] px-3.5 text-[13px] hover:bg-[var(--surface-3,var(--muted))]", FOCUS)}>
                      {t.restart}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={undo} disabled={!state.decisions.length} className={cn("flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] text-muted-foreground hover:text-foreground disabled:opacity-40", FOCUS)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5.5 4L3 6.5 5.5 9M3 6.5h6.5a3.5 3.5 0 010 7H7" />
              </svg>
              {t.undo}
              <kbd className="font-mono text-[10.5px] text-[var(--faint,var(--muted-foreground))]">Z</kbd>
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => decide("discard")} disabled={done} className={cn("flex h-10 items-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] px-4 text-[13.5px] font-medium hover:bg-[var(--surface-3,var(--muted))] disabled:opacity-40", FOCUS)}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                {t.discard}
              </button>
              <button type="button" onClick={() => decide("keep")} disabled={done} className={cn("flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40", FOCUS)}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                  <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t.keep}
              </button>
            </div>
          </div>
          <p id={`${ids}-keys`} className="sr-only">
            {t.keys}
          </p>
        </div>

        <div className="grid content-start gap-3 @[30rem]:grid-cols-2 @[46rem]:grid-cols-1">
          <Pile title={t.kept} items={kept} kept empty={t.empty} />
          <Pile title={t.discarded} items={discarded} empty={t.empty} />
        </div>
      </div>
      <p role="status" className="sr-only">
        {announce}
      </p>
    </div>
  );
}

function Pile({ title, items, kept, empty }: { title: string; items: ReviewItem[]; kept?: boolean; empty: string }) {
  return (
    <section aria-label={title} className="grid content-start gap-2 rounded-xl bg-[var(--surface-1,var(--card))] p-3.5">
      <h4 className="flex items-center justify-between font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
        <span className="flex items-center gap-2">
          {kept ? <Rosette size={13} /> : <span aria-hidden="true" className="size-[7px] rotate-45 shadow-[inset_0_0_0_1.5px_currentColor]" />}
          {title}
        </span>
        <span className="tabular-nums">{items.length}</span>
      </h4>
      <ul className="grid gap-1">
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.li key={it.id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn("truncate rounded-md bg-background px-2.5 py-1.5 text-[12.5px]", !kept && "text-muted-foreground line-through decoration-[color-mix(in_srgb,var(--foreground)_30%,transparent)]")}>
              {it.title}
            </motion.li>
          ))}
        </AnimatePresence>
        {!items.length ? <li className="px-1 py-1 text-[12px] text-[var(--faint,var(--muted-foreground))]">{empty}</li> : null}
      </ul>
    </section>
  );
}
