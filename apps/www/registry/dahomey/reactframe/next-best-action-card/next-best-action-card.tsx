"use client";

/**
 * Next Best Action Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowUpRight, ChevronDown, Clock3, RotateCcw, X } from "lucide-react";
import { Rosette as Check } from "../kit/rosette";

export interface SuggestedAction { id: string; title: string; description: string; reason: string; label: string; effort?: string; context?: string }
export interface NextBestActionCardProps {
  actions?: SuggestedAction[];
  onAction?: (action: SuggestedAction) => void | Promise<void>;
  onSnooze?: (action: SuggestedAction) => void;
  onDismiss?: (action: SuggestedAction) => void;
  theme?: "dark" | "light";
  className?: string;
}
const seed: SuggestedAction[] = [
  { id: "prototype", title: "Share the new prototype.", description: "Give your team a little time to explore before Friday’s design review.", reason: "Your project brief lists the prototype as ready. Sharing it now gives reviewers time to leave useful feedback.", label: "Prepare update", effort: "About 2 minutes", context: "Workspace redesign" },
  { id: "feedback", title: "Bring the feedback together.", description: "Turn the open research notes into a focused review agenda.", reason: "The research notes contain several recurring questions. A short agenda can help the team make decisions together.", label: "Create agenda", effort: "About 5 minutes", context: "Customer research" },
  { id: "owners", title: "Make the next step clear.", description: "Assign an owner to the follow-ups from your last review.", reason: "The meeting notes include follow-up work without owners. Assigning a person to each item makes it easier to move forward.", label: "Review follow-ups", effort: "About 3 minutes", context: "Design review" },
];
const SHEEN = "none";
function Island({ children, theme, active = false, warm = false, className }: { children: React.ReactNode; theme: "dark" | "light"; active?: boolean; warm?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div layout={!reduce} transition={{ type: "spring", stiffness: 260, damping: 30 }} className={twMerge(clsx("relative isolate w-full rounded-xl border font-sans antialiased font-sans", theme === "dark" ? "border-foreground/[0.09] bg-surface-1 text-foreground" : "border-foreground/[0.09] bg-background text-foreground", className))} style={{ backgroundImage: SHEEN, boxShadow: theme === "dark" ? "inset 0 1px 0 #ffffff1f,0 16px 48px #00000025" : "inset 0 1px 0 #ffffff,0 16px 48px #00000008" }}>
    <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-px rounded-[inherit]" animate={{ opacity: active && !reduce ? [0.35, 0.8, 0.35] : active ? 0.5 : 0.18 }} transition={{ duration: 3, repeat: active && !reduce ? Infinity : 0 }} style={{ padding: 1, background: warm ? "transparent" : "transparent", mask: "linear-gradient(var(--surface-1) 0 0) content-box,linear-gradient(var(--surface-1) 0 0)", maskComposite: "exclude", WebkitMaskComposite: "xor" }} />
    {children}
  </motion.div>;
}
function Orb({ active = false, warm = false, size = 40 }: { active?: boolean; warm?: boolean; size?: number }) {
  const reduce = useReducedMotion();
  return <span aria-hidden="true" className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
    <motion.span className="absolute inset-0 rounded-full blur-md" style={{ background: warm ? "transparent" : "transparent" }} animate={{ opacity: active && !reduce ? [0.3, 0.9, 0.3] : 0.3 }} transition={{ duration: 2.5, repeat: active && !reduce ? Infinity : 0 }} />
    <motion.svg viewBox="0 0 40 40" className="relative size-full" animate={active && !reduce ? { rotate: [0, 12, 0] } : { rotate: 0 }} transition={{ duration: 5, repeat: active && !reduce ? Infinity : 0 }}>{Array.from({ length: 81 }, (_, i) => { const x = i % 9 - 4; const y = Math.floor(i / 9) - 4; const d = Math.hypot(x, y); return d <= 4.1 ? <circle key={i} cx={20 + x * 3.9} cy={20 + y * 3.9} r={Number((1 - d * .13).toFixed(3))} fill="currentColor" opacity={Number((.95 - d * .16).toFixed(3))} /> : null; })}</motion.svg>
  </span>;
}
const action = "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-current/[0.12] px-4 text-[11px] transition-colors hover:bg-current/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2 disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none [&_svg]:shrink-0";


export function NextBestActionCard({ actions = seed, onAction, onSnooze, onDismiss, theme: themeProp, className }: NextBestActionCardProps) {
  const theme = useMode(themeProp);
  const [states, setStates] = React.useState<Record<string, "done" | "snoozed" | "dismissed">>({});
  const [pending, setPending] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const [error, setError] = React.useState("");
  const [last, setLast] = React.useState<{ id: string; title: string; state: "done" | "snoozed" | "dismissed" } | null>(null);
  const generation = React.useRef(0);
  const id = React.useId();
  React.useEffect(() => () => { generation.current++; }, []);
  const current = actions.find(a => !states[a.id]);
  const remaining = actions.filter(a => !states[a.id]).length;
  async function apply() {
    if (!current || pending) return;
    const token = ++generation.current; setPending(true); setError("");
    try { await onAction?.(current); if (token === generation.current) { setStates(s => ({ ...s, [current.id]: "done" })); setLast({ id: current.id, title: current.title, state: "done" }); setExpanded(false); } }
    catch (e) { if (token === generation.current) setError(e instanceof Error ? e.message : "Could not complete this action. Please try again."); }
    finally { if (token === generation.current) setPending(false); }
  }
  function skip(state: "snoozed" | "dismissed") {
    if (!current || pending) return;
    try { if (state === "snoozed") onSnooze?.(current); else onDismiss?.(current); setStates(s => ({ ...s, [current.id]: state })); setLast({ id: current.id, title: current.title, state }); setExpanded(false); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update this action."); }
  }
  function restore() { setStates({}); setLast(null); setExpanded(false); setError(""); }
  return <div className={twMerge("mx-auto w-full max-w-[460px]", className)}><Island theme={theme} active={pending} warm className="overflow-hidden p-5 sm:p-6">
    <header className="flex items-center gap-3"><Orb size={44} active={pending} warm /><div className="flex-1"><p className="text-[10px] uppercase tracking-[0.12em] opacity-40">A little momentum</p><p className="mt-1 text-[12px] opacity-65">Your next best action</p></div><span className="rounded-full border border-current/10 px-2.5 py-1.5 text-[9px] tabular-nums opacity-40">{remaining} remaining</span></header>
    {current ? <><div className="mt-6"><p className="text-[10px] opacity-35">{current.context ?? "Suggested for you"}</p><h3 className="mt-2 break-words text-[25px] font-medium leading-[1.2] tracking-[-0.045em]">{current.title}</h3><p className="mt-3 text-[13px] leading-6 opacity-50">{current.description}</p>{current.effort && <p className="mt-4 flex items-center gap-2 text-[10px] opacity-40"><Clock3 size={16} />{current.effort}</p>}</div>
      <div className="mt-5 rounded-xl border border-current/[0.08] bg-current/[0.025]"><button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-brand-2"><span className="opacity-65">Why this next?</span><ChevronDown size={17} className={clsx("opacity-40 transition-transform motion-reduce:transition-none", expanded && "rotate-180")} /></button><p id={id} hidden={!expanded} className="px-4 pb-4 text-[12px] leading-6 opacity-50">{current.reason}</p></div>
      {error && <p role="alert" className="mt-4 text-[11px] text-destructive/70">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-2"><button type="button" disabled={pending} onClick={apply} className={action + (theme === "dark" ? "flex-1 border-transparent bg-foreground text-surface-1 hover:bg-foreground" : "flex-1 bg-foreground text-background hover:bg-foreground")}>{pending ? "Working…" : current.label}<ArrowUpRight size={18} /></button><button type="button" disabled={pending} onClick={() => skip("snoozed")} className={action}><Clock3 size={17} />Later</button><button type="button" aria-label="Dismiss suggestion" disabled={pending} onClick={() => skip("dismissed")} className={action + "size-10 p-0"}><X size={18} /></button></div>
      {!onAction && <p className="mt-3 text-[10px] opacity-35">Demo · actions are marked complete in this preview.</p>}
    </> : <div className="py-9 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-full border border-current/10 bg-current/[0.03]"><Check size={22} /></span><h3 className="mt-5 text-[20px] font-medium tracking-[-0.03em]">A little breathing room.</h3><p className="mt-2 text-xs opacity-45">{actions.length ? "You’ve reviewed every suggestion." : "There are no suggested actions right now."}</p>{actions.length > 0 && <button type="button" onClick={restore} className={action + "mt-6"}><RotateCcw size={17} />Review again</button>}</div>}
    <footer className="mt-5 border-t border-current/[0.08] pt-4"><div className="flex items-start justify-between gap-3"><p role="status" className="text-[10px] leading-5 opacity-40">{last ? `${last.state === "done" ? "Completed" : last.state === "snoozed" ? "Set aside for later" : "Dismissed"}: ${last.title}` : "One useful step. At your own pace."}</p>{last && last.state !== "done" && <button type="button" disabled={pending} onClick={() => { setStates(s => { const next = { ...s }; delete next[last.id]; return next; }); setLast(null); setExpanded(false); }} className="shrink-0 text-[10px] underline underline-offset-4">Undo</button>}</div></footer>
  </Island></div>;
}
export default NextBestActionCard;
