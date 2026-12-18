"use client";

/**
 * Prompt Library Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface PromptItem {
  id: string;
  title: string;
  category: string;
  description?: string;
  /** Use {{name}} for fill-in variables. */
  body: string;
  uses?: number;
  author?: string;
  /** Higher is newer; used for the Recent sort. */
  created?: number;
}

export interface PromptLibraryProps {
  title?: string;
  prompts?: PromptItem[];
  categories?: string[];
  /** Called with the filled prompt when someone presses Use in chat. */
  onUse?: (text: string, prompt: PromptItem) => void;
  onCreate?: (prompt: PromptItem) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 38%, transparent)", card: "var(--surface-1)", raised: "var(--surface-2)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", hover: "color-mix(in srgb, var(--foreground) 5%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", varBg: "color-mix(in srgb, var(--primary) 14%, transparent)", fillBg: "color-mix(in srgb, var(--brand-3) 14%, transparent)", fill: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", scrim: "color-mix(in srgb, var(--foreground) 60%, transparent)", input: "var(--surface-1)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 42%, transparent)", card: "var(--surface-1)", raised: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", varBg: "color-mix(in srgb, var(--primary) 10%, transparent)", fillBg: "color-mix(in srgb, var(--brand-3) 10%, transparent)", fill: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", scrim: "color-mix(in srgb, var(--foreground) 35%, transparent)", input: "var(--background)" },
};
const CAT_COLORS = ["var(--primary)", "var(--brand-2)", "var(--brand-3)", "var(--muted-foreground)", "var(--foreground)", "var(--destructive)", "var(--brand-3)"];

const DEFAULT_PROMPTS: PromptItem[] = [
  { id: "p1", title: "Rewrite in a clearer tone", category: "Writing", description: "Make any draft easier to read.", body: "Rewrite the text below so it is clear and friendly for {{audience}}. Keep it under {{length}} words and keep every fact.\n\n{{text}}", uses: 2841, author: "Awa Hountondji", created: 3 },
  { id: "p2", title: "Explain this code", category: "Coding", description: "Step-by-step walkthrough with bug spotting.", body: "Explain what this {{language}} code does, step by step, for a {{level}} developer. Point out any bugs or risky lines.\n\n{{code}}", uses: 3920, author: "Koffi Houngbo", created: 6 },
  { id: "p3", title: "Write unit tests", category: "Coding", description: "Edge cases included, named by behaviour.", body: "Write {{framework}} tests for the function below. Cover edge cases and name each test after the behaviour it checks.\n\n{{code}}", uses: 1488, author: "Koffi Houngbo", created: 9 },
  { id: "p4", title: "Launch email", category: "Marketing", description: "Subject, three paragraphs, one call to action.", body: "Write a launch email for {{product}} aimed at {{audience}}. One subject line, three short paragraphs and a single call to action: {{call_to_action}}.", uses: 1203, author: "Aïcha Bello", created: 8 },
  { id: "p5", title: "Hero headlines", category: "Marketing", description: "Five headline and subheadline pairs.", body: "Give me 5 hero headlines with subheadlines for {{product}}, which helps {{audience}} {{benefit}}. Avoid buzzwords.", uses: 2210, author: "Aïcha Bello", created: 4 },
  { id: "p6", title: "Summarise a paper", category: "Research", description: "Question, method, result, limits, why it matters.", body: "Summarise the paper below in 5 bullets for {{audience}}: the question, the method, the result, the limits and why it matters.\n\n{{text}}", uses: 960, author: "Adjoa Tchibozo", created: 2 },
  { id: "p7", title: "Compare two options", category: "Research", description: "Table with cost, effort, risk and a pick.", body: "Compare {{option_a}} and {{option_b}} for {{use_case}}. Use a table with cost, effort and risk, then give a clear recommendation.", uses: 1735, author: "Adjoa Tchibozo", created: 7 },
  { id: "p8", title: "Calm reply to an upset customer", category: "Support", description: "Acknowledge, explain, make it right.", body: "Draft a calm reply to this customer. Acknowledge the problem, explain {{fix}} and offer {{compensation}}. Sign as {{name}}.\n\n{{message}}", uses: 2560, author: "Awa Hountondji", created: 5 },
  { id: "p9", title: "Meeting notes to actions", category: "Writing", description: "Owners and due dates, gaps flagged.", body: "Turn these meeting notes into action items with an owner and a due date. Flag anything that has no owner.\n\n{{notes}}", uses: 1890, author: "Aïcha Bello", created: 1 },
  { id: "p10", title: "FAQ from support tickets", category: "Support", description: "The five questions customers ask most.", body: "Read these support tickets and write the 5 questions customers ask most, each with a short answer in plain words.\n\n{{tickets}}", uses: 720, author: "Awa Hountondji", created: 10 },
];
const LONG_VARS = new Set(["text", "code", "notes", "message", "tickets", "content", "input"]);
const varsOf = (body: string) => Array.from(new Set(Array.from(body.matchAll(/\{\{\s*([\w-]+)\s*\}\}/g), (m) => m[1])));
const label = (v: string) => v.replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const fill = (body: string, values: Record<string, string>) => body.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (m, v: string) => values[v]?.trim() || m);
const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

type Sort = "popular" | "recent" | "favorites";

export function PromptLibrary({ title = "Prompt library", prompts, categories, onUse, onCreate, theme: themeProp, className }: PromptLibraryProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [list, setList] = React.useState<PromptItem[]>(() => prompts ?? DEFAULT_PROMPTS);
  const cats = categories ?? Array.from(new Set(list.map((x) => x.category)));
  const [cat, setCat] = React.useState("All");
  const [q, setQ] = React.useState("");
  const [sort, setSort] = React.useState<Sort>("popular");
  const [fav, setFav] = React.useState<string[]>(["p2", "p8"]);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [toast, setToast] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState({ title: "", category: "", body: "" });
  const returnTo = React.useRef<HTMLElement | null>(null);
  const seq = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const color = (c: string) => CAT_COLORS[Math.max(0, cats.indexOf(c)) % CAT_COLORS.length];
  const query = q.trim().toLowerCase();
  const rows = list
    .filter((x) => (cat === "All" || x.category === cat) && (sort !== "favorites" || fav.includes(x.id)) && (!query || `${x.title} ${x.description ?? ""} ${x.body}`.toLowerCase().includes(query)))
    .sort((a, b) => (sort === "recent" ? (b.created ?? 0) - (a.created ?? 0) : (b.uses ?? 0) - (a.uses ?? 0)));
  const current = list.find((x) => x.id === openId) ?? null;
  const vars = current ? varsOf(current.body) : [];
  const filled = current ? fill(current.body, values) : "";
  const dialogOpen = !!current || creating;

  const say = (t: string) => {
    setToast(t);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  };
  const close = () => {
    setOpenId(null);
    setCreating(false);
    const el = returnTo.current;
    if (el) requestAnimationFrame(() => el.focus());
  };
  const openPrompt = (id: string, el: HTMLElement) => {
    returnTo.current = el;
    setValues({});
    setOpenId(id);
  };
  const toggleFav = (id: string) => setFav((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const focusFirst = React.useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);
  const save = () => {
    if (!draft.title.trim() || !draft.body.trim()) return;
    seq.current += 1;
    const item: PromptItem = { id: `new-${seq.current}`, title: draft.title.trim(), category: draft.category || cats[0] || "General", body: draft.body.trim(), description: "Your prompt", uses: 0, author: "You", created: Math.max(0, ...list.map((x) => x.created ?? 0)) + 1 };
    setList((v) => [item, ...v]);
    setFresh(item.id);
    setSort("recent");
    setCat("All");
    setDraft({ title: "", category: "", body: "" });
    setCreating(false);
    onCreate?.(item);
    say("Prompt saved");
    const el = returnTo.current;
    if (el) requestAnimationFrame(() => el.focus());
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const field = cn("w-full rounded-lg border px-3 py-2 text-[13.5px]", focus);
  const fieldStyle = { borderColor: p.border, background: p.input, color: p.text, ...ring } as React.CSSProperties;
  const renderBody = (body: string, vals?: Record<string, string>, clamp?: boolean) => (
    <span className={cn("whitespace-pre-wrap", clamp && "line-clamp-3")}>
      {body.split(/(\{\{\s*[\w-]+\s*\}\})/g).map((part, i) => {
        const m = part.match(/^\{\{\s*([\w-]+)\s*\}\}$/);
        if (!m) return <React.Fragment key={i}>{part}</React.Fragment>;
        const v = vals?.[m[1]]?.trim();
        return v ? (
          <mark key={i} className="rounded px-1" style={{ background: p.fillBg, color: p.fill }}>
            {v}
          </mark>
        ) : (
          <span key={i} className="rounded px-1 font-medium" style={{ background: p.varBg, color: p.accent }}>
            {label(m[1])}
          </span>
        );
      })}
    </span>
  );
  const star = (id: string, name: string) => (
    <button type="button" onClick={() => toggleFav(id)} aria-pressed={fav.includes(id)} aria-label={`Favorite ${name}`} className={cn("relative z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent", focus)} style={{ color: fav.includes(id) ? p.accent : p.faint, ...ring }}>
      <motion.svg width="15" height="15" viewBox="0 0 24 24" fill={fav.includes(id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" animate={fav.includes(id) && !reduce ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.3 }}>
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z" />
      </motion.svg>
    </button>
  );
  const draftVars = varsOf(draft.body);

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="relative mx-auto max-w-6xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">{title}</h2>
            <p className="m-0 mt-1 text-[14px]" style={{ color: p.muted }}>
              Reusable prompts with fill-in fields. {list.length} prompts.
            </p>
          </div>
          <div className="flex w-full gap-2 @[640px]:w-auto">
            <label className="relative min-w-0 flex-1 @[640px]:w-64 @[640px]:flex-none">
              <span className="sr-only">Search prompts</span>
              <svg className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ color: p.faint }}>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search prompts" className={cn("h-10 w-full rounded-xl border pr-3 pl-9 text-[14px]", focus)} style={{ borderColor: p.border, background: p.card, color: p.text, ...ring }} />
            </label>
            <button
              type="button"
              onClick={(e) => {
                returnTo.current = e.currentTarget;
                setCreating(true);
              }}
              className={cn("flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 px-4 text-[14px] font-medium", focus)}
              style={{ background: p.on, color: p.onText, ...ring }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              New prompt
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 @[800px]:grid-cols-[180px_1fr]">
          {/* Categories */}
          <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4 @[800px]:mx-0 @[800px]:overflow-visible @[800px]:px-0">
            <ul className="m-0 flex list-none gap-1 p-0 @[800px]:flex-col">
              {["All", ...cats].map((c) => {
                const on = cat === c;
                const n = c === "All" ? list.length : list.filter((x) => x.category === c).length;
                return (
                  <li key={c} className="shrink-0">
                    <button type="button" aria-current={on ? "true" : undefined} onClick={() => setCat(c)} className={cn("relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-3 py-2 text-left text-[13.5px]", focus)} style={{ color: on ? p.text : p.muted, ...ring }}>
                      {on && <motion.span layoutId={`${uid}-cat`} className="absolute inset-0 rounded-lg" style={{ background: p.chip }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                      <span className="relative flex items-center gap-2">
                        {c !== "All" && <span className="h-2 w-2 rounded-full" style={{ background: color(c) }} aria-hidden="true" />}
                        {c}
                      </span>
                      <span className="relative text-[12px] tabular-nums" style={{ color: p.faint }}>
                        {n}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="min-w-0">
            <div role="radiogroup" aria-label="Sort" className="mb-4 flex w-fit rounded-lg border p-0.5" style={{ borderColor: p.border }}>
              {(["popular", "recent", "favorites"] as Sort[]).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={sort === s} onClick={() => setSort(s)} className={cn("relative h-7 cursor-pointer rounded-md border-0 bg-transparent px-3 text-[12.5px] capitalize", focus)} style={{ color: sort === s ? p.text : p.faint, ...ring }}>
                  {sort === s && <motion.span layoutId={`${uid}-sort`} className="absolute inset-0 rounded-md" style={{ background: p.chip }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                  <span className="relative">
                    {s}
                    {s === "favorites" ? ` ${fav.length}` : ""}
                  </span>
                </button>
              ))}
            </div>

            <ul className="m-0 grid list-none gap-3 p-0 @[560px]:grid-cols-2 @[1000px]:grid-cols-3">
              <AnimatePresence initial={false} mode="popLayout">
                {rows.map((x) => (
                  <motion.li key={x.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.97, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }} className="group relative flex flex-col rounded-xl border p-4 transition-colors hover:bg-[var(--pl-hover)]" style={{ background: p.card, borderColor: fresh === x.id ? p.accent : p.border, ["--pl-hover" as string]: p.hover }}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium" style={{ background: p.chip, color: color(x.category) }}>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color(x.category) }} aria-hidden="true" />
                        {x.category}
                      </span>
                      <span className="-mt-1.5 -mr-1.5">{star(x.id, x.title)}</span>
                    </div>
                    <h3 className="m-0 mt-2 text-[15px] font-semibold tracking-[-0.01em]">
                      <button type="button" onClick={(e) => openPrompt(x.id, e.currentTarget)} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-left after:absolute after:inset-0 after:rounded-xl after:content-['']", focus)} style={{ color: p.text, ...ring }}>
                        {x.title}
                      </button>
                    </h3>
                    {x.description && (
                      <p className="m-0 mt-1 text-[13px]" style={{ color: p.muted }}>
                        {x.description}
                      </p>
                    )}
                    <p className="m-0 mt-3 flex-1 text-[12.5px] leading-[1.65]" style={{ color: p.faint }}>
                      {renderBody(x.body, undefined, true)}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-[12px]" style={{ color: p.faint }}>
                      <span className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-semibold" style={{ background: p.chip, color: p.muted }} aria-hidden="true">
                          {(x.author ?? "?")
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                        {x.author}
                      </span>
                      <span className="tabular-nums">{fresh === x.id ? "New" : `${compact(x.uses ?? 0)} uses`}</span>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {rows.length === 0 && (
              <div className="rounded-xl border border-dashed px-6 py-14 text-center text-[14px]" style={{ borderColor: p.border, color: p.muted }}>
                {sort === "favorites" ? "No favorites here yet. Star a prompt to keep it close." : "No prompts match your search."}
              </div>
            )}
          </div>
        </div>

        {/* Detail / create panel */}
        <AnimatePresence>
          {dialogOpen && (
            <motion.div className="absolute inset-0 z-30 flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <button type="button" tabIndex={-1} aria-label="Close" className="absolute inset-0 cursor-default border-0" style={{ background: p.scrim }} onClick={close} />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${uid}-dlg`}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    close();
                  }
                }}
                initial={reduce ? false : { x: 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={reduce ? undefined : { x: 40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 38 }}
                className="sticky top-0 flex max-h-[100dvh] min-h-[min(100%,100dvh)] w-full max-w-[480px] flex-col self-start overflow-y-auto border-l"
                style={{ background: p.raised, borderColor: p.border }}
              >
                <div className="flex items-start justify-between gap-3 border-b p-5" style={{ borderColor: p.border }}>
                  <div className="min-w-0">
                    {current && (
                      <span className="text-[12px] font-medium" style={{ color: color(current.category) }}>
                        {current.category}
                      </span>
                    )}
                    <h3 id={`${uid}-dlg`} className="m-0 mt-0.5 text-[18px] font-semibold tracking-[-0.01em]">
                      {current ? current.title : "New prompt"}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    {current && star(current.id, current.title)}
                    <button type="button" onClick={close} aria-label="Close" className={cn("flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent", focus)} style={{ color: p.muted, ...ring }}>
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                        <path d="m4 4 8 8M12 4l-8 8" />
                      </svg>
                    </button>
                  </div>
                </div>

                {current ? (
                  <div className="flex flex-1 flex-col gap-5 p-5">
                    {vars.length > 0 && (
                      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
                        <legend className="mb-2 p-0 text-[12.5px]" style={{ color: p.faint }}>
                          Fill in {vars.length} {vars.length === 1 ? "field" : "fields"}
                        </legend>
                        {vars.map((v, i) => (
                          <label key={v} className="flex flex-col gap-1.5 text-[12.5px]" style={{ color: p.muted }}>
                            {label(v)}
                            {LONG_VARS.has(v) ? (
                              <textarea ref={i === 0 ? focusFirst : undefined} rows={3} value={values[v] ?? ""} onChange={(e) => setValues((s) => ({ ...s, [v]: e.target.value }))} className={cn(field, "resize-y font-mono text-[12.5px]")} style={fieldStyle} />
                            ) : (
                              <input ref={i === 0 ? focusFirst : undefined} value={values[v] ?? ""} onChange={(e) => setValues((s) => ({ ...s, [v]: e.target.value }))} className={field} style={fieldStyle} />
                            )}
                          </label>
                        ))}
                      </fieldset>
                    )}
                    <div>
                      <p className="m-0 mb-1.5 flex items-center justify-between text-[12.5px]" style={{ color: p.faint }}>
                        Preview
                        <span className="tabular-nums">
                          {vars.filter((v) => values[v]?.trim()).length}/{vars.length} filled
                        </span>
                      </p>
                      <div className="rounded-xl border p-3.5 text-[13.5px] leading-[1.7]" style={{ borderColor: p.border, background: p.input }} aria-live="polite">
                        {renderBody(current.body, values)}
                      </div>
                    </div>
                    <div className="sticky bottom-0 -mx-5 mt-auto -mb-5 flex gap-2 border-t px-5 py-4" style={{ background: p.raised, borderColor: p.border }}>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(filled).catch(() => {});
                          say("Copied to clipboard");
                        }}
                        className={cn("flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-[14px]", focus)}
                        style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M9 9h10v10H9zM5 15V5h10" />
                        </svg>
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUse?.(filled, current);
                          setList((l) => l.map((x) => (x.id === current.id ? { ...x, uses: (x.uses ?? 0) + 1 } : x)));
                          close();
                          say("Prompt sent to chat");
                        }}
                        className={cn("flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 text-[14px] font-medium", focus)}
                        style={{ background: p.on, color: p.onText, ...ring }}
                      >
                        Use in chat
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14m-6-6 6 6-6 6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    className="flex flex-1 flex-col gap-4 p-5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      save();
                    }}
                  >
                    <label className="flex flex-col gap-1.5 text-[12.5px]" style={{ color: p.muted }}>
                      Title
                      <input ref={focusFirst} required value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} placeholder="e.g. Turn bullet points into a blog intro" className={field} style={fieldStyle} />
                    </label>
                    <label className="flex flex-col gap-1.5 text-[12.5px]" style={{ color: p.muted }}>
                      Category
                      <select value={draft.category || cats[0]} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} className={cn(field, "cursor-pointer")} style={fieldStyle}>
                        {cats.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1.5 text-[12.5px]" style={{ color: p.muted }}>
                      Prompt
                      <textarea required rows={6} value={draft.body} onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))} placeholder="Write the prompt. Use {{name}} for anything people should fill in." className={cn(field, "resize-y leading-[1.6]")} style={fieldStyle} aria-describedby={`${uid}-vars`} />
                    </label>
                    <div id={`${uid}-vars`} className="flex min-h-6 flex-wrap items-center gap-1.5 text-[12px]" style={{ color: p.faint }} aria-live="polite">
                      {draftVars.length ? (
                        <>
                          Fields found:
                          {draftVars.map((v) => (
                            <span key={v} className="rounded px-1.5 py-0.5 font-medium" style={{ background: p.varBg, color: p.accent }}>
                              {label(v)}
                            </span>
                          ))}
                        </>
                      ) : (
                        <>
                          Tip: wrap words in double braces, like <code className="font-mono">{"{{topic}}"}</code>, to make a field.
                        </>
                      )}
                    </div>
                    <div className="sticky bottom-0 -mx-5 mt-auto -mb-5 flex gap-2 border-t px-5 py-4" style={{ background: p.raised, borderColor: p.border }}>
                      <button type="button" onClick={close} className={cn("h-10 flex-1 cursor-pointer rounded-xl border text-[14px]", focus)} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                        Cancel
                      </button>
                      <button type="submit" disabled={!draft.title.trim() || !draft.body.trim()} className={cn("h-10 flex-1 cursor-pointer rounded-xl border-0 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
                        Save prompt
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center px-4" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div key={toast} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 6 }} className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium " style={{ background: p.on, color: p.onText }}>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 8.5 3 3 7-7" />
                </svg>
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default PromptLibrary;
