"use client";

/**
 * Knowledge Source Map, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowUpRight, FileText, Globe, Search, Database, Network } from "lucide-react";
import { Rosette as Check } from "../kit/rosette";

export interface KnowledgeSource { id: string; title: string; kind: "document" | "web" | "database"; excerpt: string; href?: string; updated?: string }
export interface KnowledgeSourceMapProps {
  sources?: KnowledgeSource[];
  answerTitle?: string;
  onSourceSelect?: (source: KnowledgeSource) => void;
  theme?: "dark" | "light";
  className?: string;
}
const seed: KnowledgeSource[] = [
  { id: "brief", title: "Project brief", kind: "document", excerpt: "The workspace redesign should simplify the path from a question to a clear next step.", updated: "Updated today" },
  { id: "research", title: "Customer research", kind: "database", excerpt: "Teams asked for a single place to review decisions, sources and follow-up work.", updated: "Updated yesterday" },
  { id: "guidelines", title: "Design principles", kind: "web", excerpt: "Use a clear visual hierarchy, progressive disclosure and meaningful feedback.", href: "https://www.w3.org/WAI/tips/designing/", updated: "Reference page" },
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


export function KnowledgeSourceMap({ sources = seed, answerTitle = "Your workspace, connected.", onSourceSelect, theme: themeProp, className }: KnowledgeSourceMapProps) {
  const theme = useMode(themeProp);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const id = React.useId();
  const selected = sources.find(s => s.id === selectedId) ?? sources[0];
  const visible = sources.filter(s => `${s.title} ${s.kind} ${s.excerpt}`.toLowerCase().includes(query.toLowerCase()));
  const graphHeight = Math.max(232, visible.length * 68);
  const safeHref = selected?.href && /^(https?:\/\/|\/(?!\/))/.test(selected.href) ? selected.href : undefined;
  return <div className={twMerge("mx-auto w-full max-w-[660px]", className)}><Island theme={theme} className="overflow-hidden">
    <header className="flex items-center gap-3 px-5 pb-5 pt-6 sm:px-6"><Orb size={44} /><div className="min-w-0 flex-1"><h3 className="text-[15px] font-medium tracking-[-0.025em]">Every answer has a starting point.</h3><p className="mt-1 text-[11px] opacity-45">Explore the context behind the conversation.</p></div><Network size={20} className="hidden shrink-0 opacity-30 sm:block" /></header>
    <div className="px-5 sm:px-6"><label htmlFor={id} className="sr-only">Find a knowledge source</label><div className="flex items-center gap-2 rounded-xl border border-current/[0.09] bg-current/[0.02] px-3 focus-within:border-brand-2/50"><Search size={17} className="opacity-35" /><input id={id} value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a source…" className="min-h-10 min-w-0 flex-1 bg-transparent text-xs outline-none" /><span className="shrink-0 text-[10px] opacity-35">{visible.length} sources</span></div></div>
    <div className="mx-5 mt-5 max-h-[420px] overflow-y-auto rounded-xl border border-current/[0.07] bg-current/[0.02] sm:mx-6">
      {visible.length ? <div className="relative p-3 sm:p-4" style={{ minHeight: graphHeight }}>
        <svg aria-hidden="true" viewBox={`0 0 1000 ${graphHeight}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full sm:block">{visible.map((s, i) => { const y = (i + .5) * graphHeight / visible.length; return <path key={s.id} d={`M390 ${y} C500 ${y},500 ${graphHeight / 2},610 ${graphHeight / 2}`} fill="none" stroke={selected?.id === s.id ? "var(--brand-2)" : "currentColor"} strokeWidth={selected?.id === s.id ? 1.8 : 1} opacity={selected?.id === s.id ? .7 : .12} />; })}</svg>
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <ul aria-label="Knowledge sources" className="flex w-full flex-col gap-2 sm:w-[39%]" style={{ minHeight: graphHeight - 32, justifyContent: "space-around" }}>{visible.map(s => { const Icon = s.kind === "web" ? Globe : s.kind === "database" ? Database : FileText; return <li key={s.id}><button type="button" aria-pressed={selected?.id === s.id} onClick={() => { setSelectedId(s.id); onSourceSelect?.(s); }} className={clsx("flex min-h-12 w-full items-center gap-2.5 rounded-xl border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-2", selected?.id === s.id ? "border-brand-2/40 bg-brand-2/[0.08]" : "border-current/10 bg-current/[0.025] hover:bg-current/[0.06]")}><Icon size={18} className="shrink-0 opacity-55" /><span className="min-w-0 flex-1 truncate text-[11px]">{s.title}</span>{selected?.id === s.id && <Check size={15} className="shrink-0 text-brand-2" />}</button></li>; })}</ul>
          <div className="flex w-full flex-col items-center justify-center rounded-xl border border-current/10 bg-current/[0.025] p-4 text-center sm:w-[39%]"><Orb size={48} active /><span className="mt-2 text-[9px] uppercase tracking-wider opacity-35">Connected context</span><p className="mt-2 break-words text-[13px] leading-5">{answerTitle}</p><span className="mt-3 rounded-full border border-current/10 px-2.5 py-1 text-[9px] opacity-40">{sources.length} linked sources</span></div>
        </div>
      </div> : <p className="py-14 text-center text-xs opacity-40">{sources.length ? "No sources match your search." : "Add a source to connect your context."}</p>}
    </div>
    {selected && <section aria-label="Selected source details" className="m-5 rounded-xl border border-current/[0.08] p-4 sm:m-6"><div className="flex items-center justify-between gap-3"><h4 className="text-[12px] font-medium">{selected.title}</h4><span className="text-[9px] opacity-35">{selected.updated ?? selected.kind}</span></div><p className="mt-3 break-words text-[12px] leading-6 opacity-55">{selected.excerpt}</p>{safeHref && <a href={safeHref} target="_blank" rel="noopener noreferrer" className={action + "mt-4"}>Open source<ArrowUpRight size={17} /></a>}</section>}
    <footer className="flex items-center justify-between gap-3 border-t border-current/[0.07] px-5 py-4 text-[10px] opacity-35 sm:px-6"><span>Sources supplied by your application</span><span className="shrink-0">Traceable context</span></footer>
  </Island></div>;
}
export default KnowledgeSourceMap;
