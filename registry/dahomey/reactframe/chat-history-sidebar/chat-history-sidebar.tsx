"use client";

/**
 * Chat History Sidebar, from ReactFrame (https://reactframe.com).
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

export interface HistoryProject {
  id: string;
  name: string;
  color: string;
}
export interface HistoryChat {
  id: string;
  title: string;
  /** Days since the chat was last updated: 0 is today. Used for the date groups. */
  daysAgo: number;
  prompt: string;
  answer: string;
  project?: string;
  pinned?: boolean;
  archived?: boolean;
}
type Msg = { id: string; from: "user" | "assistant"; text: string };

export interface ChatHistorySidebarProps {
  workspace?: string;
  model?: string;
  chats?: HistoryChat[];
  projects?: HistoryProject[];
  user?: { name: string; plan?: string };
  defaultActiveId?: string | null;
  defaultCollapsed?: boolean;
  onSelect?: (id: string) => void;
  onNew?: () => void;
  onRename?: (id: string, title: string) => void;
  onDelete?: (id: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", side: "var(--surface-1)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-2)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4.5%, transparent)", active: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", accentSoft: "color-mix(in srgb, var(--primary) 16%, transparent)", danger: "var(--destructive)", menu: "var(--surface-2)", scrim: "color-mix(in srgb, var(--foreground) 55%, transparent)", user: "var(--surface-2)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--surface-1)", side: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", active: "color-mix(in srgb, var(--foreground) 7%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", accentSoft: "color-mix(in srgb, var(--primary) 12%, transparent)", danger: "var(--destructive)", menu: "var(--surface-1)", scrim: "color-mix(in srgb, var(--foreground) 30%, transparent)", user: "var(--surface-2)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

const DEFAULT_PROJECTS: HistoryProject[] = [
  { id: "launch", name: "Spring launch", color: "var(--primary)" },
  { id: "eng", name: "Engineering", color: "var(--primary)" },
  { id: "home", name: "Personal", color: "var(--brand-3)" },
];
const DEFAULT_CHATS: HistoryChat[] = [
  { id: "c1", title: "Launch email subject lines", daysAgo: 0, project: "launch", pinned: true, prompt: "Give me subject lines for our spring launch email. Calm, not salesy.", answer: "Here are five to test:\n1. Something new for spring\n2. We rebuilt the editor\n3. Faster, quieter, ready today\n4. Your workspace, one step lighter\n5. A small update you'll notice every day" },
  { id: "c2", title: "Fix flaky checkout test", daysAgo: 0, project: "eng", prompt: "Our checkout end-to-end test fails about one run in ten. It clicks Pay before the button is enabled.", answer: "Wait for the state, not for time. Replace the fixed sleep with an assertion that the Pay button is enabled, then click. If the button re-renders, query it again after the wait so you don't hold a stale handle." },
  { id: "c3", title: "Explain Rust lifetimes", daysAgo: 1, project: "eng", prompt: "Explain Rust lifetimes like I know TypeScript.", answer: "A lifetime is the compiler's name for how long a reference stays valid. TypeScript never asks because the garbage collector keeps things alive; Rust has no collector, so it checks at compile time that nothing points at memory that's already gone." },
  { id: "c4", title: "Lisbon weekend plan", daysAgo: 1, project: "home", prompt: "Plan two relaxed days in Lisbon with lots of walking and good coffee.", answer: "Day 1: Alfama in the morning before the crowds, lunch near Graça, tram 28 back down, sunset at Miradouro de Santa Catarina.\nDay 2: Belém early, then LX Factory for coffee and books." },
  { id: "c5", title: "SQL for monthly churn", daysAgo: 3, project: "eng", prompt: "Write SQL for monthly logo churn from a subscriptions table.", answer: "Count customers active at the start of each month, then those of them who are no longer active at the end. Churn is the second number divided by the first. I'd use a calendar CTE and a left join on the end-of-month status." },
  { id: "c6", title: "Pricing page FAQ", daysAgo: 4, project: "launch", prompt: "Draft six FAQ answers for our pricing page.", answer: "1. Can I change plans later? Yes, any time, and we prorate the difference.\n2. Is there a free trial? 14 days on every paid plan, no card needed.\n3. Do you offer discounts for non-profits? Yes, 40% off Team." },
  { id: "c7", title: "the database index advice", daysAgo: 6, project: "eng", prompt: "This query on orders (customer_id, created_at) is slow. Which index?", answer: "A composite index on (customer_id, created_at DESC) matches both the filter and the sort, so the database can read the newest rows for a customer without sorting." },
  { id: "c8", title: "Birthday party for a 7-year-old", daysAgo: 9, project: "home", prompt: "Ideas for a backyard birthday party for a 7-year-old who loves space.", answer: "Build a cardboard rocket photo booth, run a 'planet hunt' with painted balls hidden in the garden, and end with glow sticks and a star map on a sheet." },
  { id: "c9", title: "Summarise user interviews", daysAgo: 12, project: "launch", prompt: "Summarise the five interview notes I pasted into themes.", answer: "Three themes came up in four of five interviews: onboarding takes too long, people can't find shared files, and the mobile app is used mostly for approvals." },
  { id: "c10", title: "Regex for UK postcodes", daysAgo: 18, project: "eng", prompt: "A practical regex for UK postcodes.", answer: "^[A-Z]{1,2}\\d[A-Z\\d]? ?\\d[A-Z]{2}$ with the i flag covers real-world input. Validate against a lookup service if the address really matters." },
  { id: "c11", title: "Offsite agenda ideas", daysAgo: 26, prompt: "A one-day offsite agenda for a team of 12.", answer: "Start with a 30-minute look back, then two working sessions on the biggest open question, a long lunch outside, and finish with a short 'one thing I'll change' round." },
  { id: "c12", title: "Cover letter for design role", daysAgo: 41, project: "home", prompt: "Help me tighten this cover letter for a product design role.", answer: "Lead with the outcome from your best project, not your title. Cut the second paragraph to two sentences and end with one specific reason you want this team." },
  { id: "c13", title: "Compare vector databases", daysAgo: 58, project: "eng", archived: true, prompt: "Compare three vector databases for a small RAG app.", answer: "For under a million vectors, a the database extension keeps everything in one place. Move to a dedicated store when you need filtering at scale or very low latency." },
];
const REPLY = "Good follow-up. Here's a tighter version, and I kept the parts you liked from the first draft.";

const GROUPS = ["Today", "Yesterday", "Previous 7 days", "Previous 30 days", "Older"] as const;
const groupOf = (d: number) => (d <= 0 ? GROUPS[0] : d === 1 ? GROUPS[1] : d <= 7 ? GROUPS[2] : d <= 30 ? GROUPS[3] : GROUPS[4]);
const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function Highlight({ text, q, color }: { text: string; q: string; color: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-transparent px-0 font-semibold" style={{ color, boxShadow: `inset 0 -0.5em 0 color-mix(in srgb, ${color} 20%, transparent)` }}>
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  );
}

const Icon = {
  panel: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="shrink-0">
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.5 4.5v15" />
    </svg>
  ),
  pen: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  ),
  search: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="shrink-0">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4-4" />
    </svg>
  ),
  dots: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
      <circle cx="5" cy="12" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="19" cy="12" r="1.7" />
    </svg>
  ),
  pin: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4z" />
    </svg>
  ),
  box: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="M3.5 7.5h17v3h-17zM5 10.5v9h14v-9M10 14h4" />
    </svg>
  ),
  send: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  ),
};

export function ChatHistorySidebar({
  workspace = "Lumen",
  model = "Lumen 3",
  chats: chatsProp,
  projects = DEFAULT_PROJECTS,
  user = { name: "Awa Hountondji", plan: "Pro" },
  defaultActiveId = "c2",
  defaultCollapsed = false,
  onSelect,
  onNew,
  onRename,
  onDelete,
  theme: themeProp,
  className,
}: ChatHistorySidebarProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const sideRef = React.useRef<HTMLElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [chats, setChats] = React.useState<HistoryChat[]>(() => chatsProp ?? DEFAULT_CHATS);
  const [active, setActive] = React.useState<string | null>(defaultActiveId);
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);
  const [narrow, setNarrow] = React.useState(false);
  const [drawer, setDrawer] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [projectFilter, setProjectFilter] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"chats" | "archived">("chats");
  const [menu, setMenu] = React.useState<{ id: string; top: number } | null>(null);
  const [renaming, setRenaming] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<{ chat: HistoryChat; index: number; kind: "deleted" | "archived"; n: number } | null>(null);
  const [extra, setExtra] = React.useState<Record<string, Msg[]>>({});
  const [draft, setDraft] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const seq = React.useRef(0);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 720));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  React.useEffect(() => {
    if (!typing) return;
    const target = active;
    const id = setTimeout(() => {
      setTyping(false);
      if (!target) return;
      seq.current += 1;
      const n = seq.current;
      setExtra((x) => ({ ...x, [target]: [...(x[target] ?? []), { id: `r${n}`, from: "assistant", text: REPLY }] }));
    }, 900);
    return () => clearTimeout(id);
  }, [typing, active]);

  React.useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-history-menu]")) setMenu(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const id = menu.id;
        setMenu(null);
        requestAnimationFrame(() => document.getElementById(`${uid}-more-${id}`)?.focus());
      }
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", key);
    };
  }, [menu, uid]);

  const query = q.trim();
  const visible = chats.filter((c) => (view === "archived" ? c.archived : !c.archived) && (!projectFilter || c.project === projectFilter) && (!query || `${c.title} ${c.answer}`.toLowerCase().includes(query.toLowerCase())));
  const pinned = view === "chats" ? visible.filter((c) => c.pinned) : [];
  const grouped = GROUPS.map((g) => ({ g, items: visible.filter((c) => (view === "archived" || !c.pinned) && groupOf(c.daysAgo) === g) })).filter((x) => x.items.length);
  const archivedCount = chats.filter((c) => c.archived).length;
  const chat = chats.find((c) => c.id === active) ?? null;
  const projectOf = (id?: string) => projects.find((x) => x.id === id);
  const sideOpen = narrow ? drawer : !collapsed;

  const select = (id: string) => {
    setActive(id);
    setMenu(null);
    if (narrow) setDrawer(false);
    onSelect?.(id);
  };
  const newChat = () => {
    setActive(null);
    setView("chats");
    if (narrow) setDrawer(false);
    onNew?.();
  };
  const update = (id: string, patch: Partial<HistoryChat>) => setChats((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const remove = (id: string, kind: "deleted" | "archived") => {
    const index = chats.findIndex((c) => c.id === id);
    const c = chats[index];
    if (!c) return;
    seq.current += 1;
    setToast({ chat: c, index, kind, n: seq.current });
    if (kind === "deleted") {
      setChats((cs) => cs.filter((x) => x.id !== id));
      onDelete?.(id);
    } else update(id, { archived: true, pinned: false });
    if (active === id) setActive(null);
    setMenu(null);
  };
  const undo = () => {
    if (!toast) return;
    const { chat: c, index } = toast;
    setChats((cs) => (cs.some((x) => x.id === c.id) ? cs.map((x) => (x.id === c.id ? c : x)) : [...cs.slice(0, index), c, ...cs.slice(index)]));
    setToast(null);
  };
  const openMenu = (id: string, btn: HTMLElement) => {
    if (menu?.id === id) return setMenu(null);
    const side = sideRef.current?.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    if (!side) return;
    const h = 292;
    const below = r.bottom - side.top + 4;
    setMenu({ id, top: below + h > side.height - 8 ? Math.max(8, r.top - side.top - h - 4) : below });
  };
  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    seq.current += 1;
    const n = seq.current;
    let id = active;
    if (!id) {
      id = `new${n}`;
      const fresh: HistoryChat = { id, title: text.length > 34 ? `${text.slice(0, 34)}…` : text, daysAgo: 0, prompt: text, answer: "" };
      setChats((cs) => [fresh, ...cs]);
      setActive(id);
      setView("chats");
    } else {
      const target = id;
      setExtra((x) => ({ ...x, [target]: [...(x[target] ?? []), { id: `u${n}`, from: "user", text }] }));
    }
    setDraft("");
    setTyping(true);
  };

  const rowBtn = (c: HistoryChat) => {
    const isActive = c.id === active;
    const proj = projectOf(c.project);
    return (
      <motion.li key={c.id} layout={reduce ? false : "position"} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -16, height: 0, marginTop: 0 }} transition={{ duration: 0.2 }} className="group relative">
        {isActive && <motion.span layoutId={`${uid}-active`} className="absolute inset-0 rounded-lg" style={{ background: p.active }} transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
        {renaming === c.id ? (
          <form
            className="relative px-1 py-0.5"
            onSubmit={(e) => {
              e.preventDefault();
              const v = String(new FormData(e.currentTarget).get("t") ?? "").trim();
              if (v) {
                update(c.id, { title: v });
                onRename?.(c.id, v);
              }
              setRenaming(null);
            }}
          >
            <label className="sr-only" htmlFor={`${uid}-rn-${c.id}`}>
              Rename chat
            </label>
            <input
              id={`${uid}-rn-${c.id}`}
              name="t"
              defaultValue={c.title}
              ref={(el) => {
                if (el && document.activeElement !== el && !el.dataset.f) {
                  el.dataset.f = "1";
                  el.focus({ preventScroll: true });
                  el.select();
                }
              }}
              onBlur={(e) => e.currentTarget.form?.requestSubmit()}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setRenaming(null);
                }
              }}
              className="h-8 w-full rounded-md border px-2 text-[13.5px] outline-none"
              style={{ background: p.card, borderColor: p.accent, color: p.text }}
            />
          </form>
        ) : (
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => select(c.id)}
              aria-current={isActive ? "page" : undefined}
              className="flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-8 pl-2.5 text-left text-[13.5px] outline-none hover:bg-[var(--h)] focus-visible:ring-2"
              style={{ color: isActive ? p.text : p.muted, ["--h" as string]: isActive ? "transparent" : p.hover, ["--tw-ring-color" as string]: p.ring }}
            >
              {proj && !projectFilter && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: proj.color }} />}
              <span className="min-w-0 flex-1 truncate">
                <Highlight text={c.title} q={query} color={p.accent} />
              </span>
            </button>
            <button
              id={`${uid}-more-${c.id}`}
              type="button"
              data-history-menu
              aria-label={`Options for ${c.title}`}
              aria-haspopup="menu"
              aria-expanded={menu?.id === c.id}
              onClick={(e) => openMenu(c.id, e.currentTarget)}
              className={cn("absolute right-1 grid h-7 w-7 cursor-pointer place-items-center rounded-md border-0 bg-transparent outline-none focus-visible:ring-2 focus-visible:opacity-100 [@media(hover:none)]:opacity-100", isActive || menu?.id === c.id ? "opacity-100" : "opacity-0 group-hover:opacity-100")}
              style={{ color: p.muted, ["--tw-ring-color" as string]: p.ring }}
            >
              {Icon.dots}
            </button>
          </div>
        )}
      </motion.li>
    );
  };

  const menuChat = menu ? chats.find((c) => c.id === menu.id) : null;
  const msgs: Msg[] = chat ? [...(chat.answer ? [{ id: "p", from: "user" as const, text: chat.prompt }, { id: "a", from: "assistant" as const, text: chat.answer }] : [{ id: "p", from: "user" as const, text: chat.prompt }]), ...(extra[chat.id] ?? [])] : [];

  const sidebar = (
    <motion.aside
      ref={sideRef}
      aria-label="Chat history"
      initial={false}
      animate={narrow ? { x: drawer ? 0 : -300, width: 284 } : { x: 0, width: collapsed ? 60 : 272 }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
      className={cn("relative z-20 flex h-full shrink-0 flex-col overflow-hidden border-r", narrow && "absolute inset-y-0 left-0 ")}
      style={{ background: p.side, borderColor: p.border }}
      inert={narrow && !drawer ? true : undefined}
    >
      {/* Top */}
      <div className={cn("flex h-14 shrink-0 items-center gap-2 px-3", !sideOpen && "flex-col justify-center")}>
        {sideOpen && (
          <span className="flex min-w-0 flex-1 items-center gap-2 pl-1">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[12px] font-bold" style={{ background: p.on, color: p.onText }}>
              {workspace[0]}
            </span>
            <span className="truncate text-[14px] font-semibold">{workspace}</span>
          </span>
        )}
        <button
          type="button"
          onClick={() => (narrow ? setDrawer(false) : setCollapsed((v) => !v))}
          aria-label={narrow ? "Close sidebar" : collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={sideOpen}
          className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent outline-none hover:bg-[var(--h)] focus-visible:ring-2"
          style={{ color: p.muted, ["--h" as string]: p.hover, ["--tw-ring-color" as string]: p.ring }}
        >
          {Icon.panel}
        </button>
      </div>

      {/* Actions */}
      <div className={cn("shrink-0 space-y-1 px-3", !sideOpen && "flex flex-col items-center")}>
        <button
          type="button"
          onClick={newChat}
          aria-label={sideOpen ? undefined : "New chat"}
          className={cn("flex h-9 cursor-pointer items-center gap-2.5 rounded-lg border-0 text-[13.5px] font-medium outline-none focus-visible:ring-2", sideOpen ? "w-full px-2.5" : "w-9 justify-center")}
          style={{ background: active === null && view === "chats" ? p.active : "transparent", color: p.text, ["--tw-ring-color" as string]: p.ring }}
        >
          {Icon.pen}
          {sideOpen && <span className="flex-1 text-left">New chat</span>}
        </button>
        {sideOpen ? (
          <label className="flex h-9 items-center gap-2.5 rounded-lg border px-2.5" style={{ borderColor: p.border, background: p.bg }}>
            <span style={{ color: p.faint }}>{Icon.search}</span>
            <span className="sr-only">Search chats</span>
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13.5px] outline-none" style={{ color: p.text }} />
            {q ? (
              <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="cursor-pointer border-0 bg-transparent text-[15px] leading-none" style={{ color: p.faint }}>
                ×
              </button>
            ) : (
              <kbd className="rounded border px-1 font-sans text-[10.5px]" style={{ borderColor: p.border, color: p.faint }}>
                ⌘K
              </kbd>
            )}
          </label>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCollapsed(false);
              requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
            }}
            aria-label="Search chats"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent outline-none hover:bg-[var(--h)] focus-visible:ring-2"
            style={{ color: p.text, ["--h" as string]: p.hover, ["--tw-ring-color" as string]: p.ring }}
          >
            {Icon.search}
          </button>
        )}
      </div>

      {/* Lists */}
      {sideOpen ? (
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 [scrollbar-width:thin]" onScroll={() => menu && setMenu(null)}>
          {view === "chats" && (
            <>
              <p className="m-0 px-2.5 pb-1 text-[11px] font-semibold tracking-[0.08em] uppercase" style={{ color: p.faint }}>
                Projects
              </p>
              <ul className="m-0 mb-3 list-none p-0">
                {projects.map((pr) => {
                  const on = projectFilter === pr.id;
                  const count = chats.filter((c) => c.project === pr.id && !c.archived).length;
                  return (
                    <li key={pr.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setProjectFilter(on ? null : pr.id)}
                        className="flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 px-2.5 text-left text-[13px] outline-none hover:bg-[var(--h)] focus-visible:ring-2"
                        style={{ background: on ? p.accentSoft : "transparent", color: on ? p.text : p.muted, ["--h" as string]: on ? p.accentSoft : p.hover, ["--tw-ring-color" as string]: p.ring }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={pr.color} strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                          <path d="M3.5 6.5h6l2 2h9v10h-17z" fill={on ? pr.color : "none"} fillOpacity={0.25} />
                        </svg>
                        <span className="min-w-0 flex-1 truncate">{pr.name}</span>
                        <span className="text-[11.5px] tabular-nums" style={{ color: p.faint }}>
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {view === "archived" && (
            <button type="button" onClick={() => setView("chats")} className="mb-2 flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-[13px] font-medium outline-none focus-visible:ring-2" style={{ color: p.text, ["--tw-ring-color" as string]: p.ring }}>
              <span aria-hidden="true">←</span> Archived chats
            </button>
          )}

          <p className="sr-only" aria-live="polite">
            {query ? `${visible.length} ${visible.length === 1 ? "chat" : "chats"} found` : ""}
          </p>
          {pinned.length > 0 && (
            <section aria-label="Pinned">
              <p className="m-0 flex items-center gap-1.5 px-2.5 pb-1 text-[11px] font-semibold tracking-[0.08em] uppercase" style={{ color: p.faint }}>
                {Icon.pin} Pinned
              </p>
              <ul className="m-0 mb-3 list-none p-0">
                <AnimatePresence initial={false}>{pinned.map(rowBtn)}</AnimatePresence>
              </ul>
            </section>
          )}
          {grouped.map(({ g, items }) => (
            <section key={g} aria-label={g}>
              <p className="m-0 px-2.5 pb-1 text-[11px] font-semibold tracking-[0.08em] uppercase" style={{ color: p.faint }}>
                {g}
              </p>
              <ul className="m-0 mb-3 list-none p-0">
                <AnimatePresence initial={false}>{items.map(rowBtn)}</AnimatePresence>
              </ul>
            </section>
          ))}
          {!visible.length && (
            <div className="px-2.5 py-6 text-center text-[13px]" style={{ color: p.muted }}>
              {query ? `No chats match “${query}”.` : view === "archived" ? "Nothing archived." : "No chats in this project yet."}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col items-center gap-2">
          {projects.map((pr) => (
            <button
              key={pr.id}
              type="button"
              aria-label={`${pr.name} project`}
              aria-pressed={projectFilter === pr.id}
              onClick={() => {
                setProjectFilter(pr.id);
                setCollapsed(false);
              }}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent outline-none hover:bg-[var(--h)] focus-visible:ring-2"
              style={{ ["--h" as string]: p.hover, ["--tw-ring-color" as string]: p.ring }}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: pr.color, boxShadow: projectFilter === pr.id ? `0 0 0 2px ${p.side}, 0 0 0 3.5px ${pr.color}` : undefined }} />
            </button>
          ))}
        </div>
      )}

      {/* Bottom */}
      <div className={cn("shrink-0 border-t p-3", !sideOpen && "flex flex-col items-center")} style={{ borderColor: p.border }}>
        {sideOpen && view === "chats" && archivedCount > 0 && (
          <button type="button" onClick={() => setView("archived")} className="mb-2 flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 text-[13px] outline-none hover:bg-[var(--h)] focus-visible:ring-2" style={{ color: p.muted, ["--h" as string]: p.hover, ["--tw-ring-color" as string]: p.ring }}>
            {Icon.box}
            <span className="flex-1 text-left">Archived</span>
            <span className="text-[11.5px] tabular-nums" style={{ color: p.faint }}>
              {archivedCount}
            </span>
          </button>
        )}
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold" style={{ background: p.accentSoft, color: p.accent }} aria-hidden={!sideOpen ? undefined : true} title={sideOpen ? undefined : user.name}>
            {initials(user.name)}
          </span>
          {sideOpen && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium">{user.name}</span>
              {user.plan && (
                <span className="block text-[11.5px]" style={{ color: p.faint }}>
                  {user.plan} plan
                </span>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Row menu */}
      <AnimatePresence>
        {menu && menuChat && sideOpen && (
          <motion.div
            key="menu"
            data-history-menu
            role="menu"
            aria-label={`Options for ${menuChat.title}`}
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="absolute right-3 z-30 w-[200px] origin-top-right rounded-xl border p-1 "
            style={{ top: menu.top, background: p.menu, borderColor: p.border }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[role^=menuitem]")];
              const i = items.indexOf(document.activeElement as HTMLElement);
              items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
            }}
          >
            {(() => {
              const item = "flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-left text-[13px] outline-none hover:bg-[var(--h)] focus-visible:bg-[var(--h)]";
              const st = { color: p.text, ["--h" as string]: p.hover } as React.CSSProperties;
              return (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    className={item}
                    style={st}
                    ref={(el) => {
                      if (el && !el.dataset.f) {
                        el.dataset.f = "1";
                        el.focus({ preventScroll: true });
                      }
                    }}
                    onClick={() => {
                      setRenaming(menuChat.id);
                      setMenu(null);
                    }}
                  >
                    Rename
                  </button>
                  {view === "chats" ? (
                    <>
                      <button type="button" role="menuitem" className={item} style={st} onClick={() => { update(menuChat.id, { pinned: !menuChat.pinned }); setMenu(null); }}>
                        {menuChat.pinned ? "Unpin" : "Pin to top"}
                      </button>
                      <button type="button" role="menuitem" className={item} style={st} onClick={() => remove(menuChat.id, "archived")}>
                        Archive
                      </button>
                    </>
                  ) : (
                    <button type="button" role="menuitem" className={item} style={st} onClick={() => { update(menuChat.id, { archived: false, daysAgo: 0 }); setMenu(null); }}>
                      Restore
                    </button>
                  )}
                  <div className="my-1 h-px" style={{ background: p.border }} />
                  <p className="m-0 px-2.5 pt-1 pb-0.5 text-[10.5px] font-semibold tracking-[0.08em] uppercase" style={{ color: p.faint }}>
                    Move to
                  </p>
                  {[...projects, { id: "", name: "No project", color: p.faint }].map((pr) => {
                    const on = (menuChat.project ?? "") === pr.id;
                    return (
                      <button key={pr.id || "none"} type="button" role="menuitemradio" aria-checked={on} className={item} style={st} onClick={() => { update(menuChat.id, { project: pr.id || undefined }); setMenu(null); }}>
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: pr.color }} aria-hidden="true" />
                        <span className="flex-1">{pr.name}</span>
                        {on && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0" style={{ color: p.accent }}>
                            <path d="m5 12 5 5 9-10" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                  <div className="my-1 h-px" style={{ background: p.border }} />
                  <button type="button" role="menuitem" className={item} style={{ ...st, color: p.danger }} onClick={() => remove(menuChat.id, "deleted")}>
                    Delete
                  </button>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate flex h-[640px] w-full overflow-hidden", className)}
      style={{ background: p.bg, color: p.text }}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (narrow) setDrawer(true);
          else setCollapsed(false);
          requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
        }
      }}
    >
      {sidebar}
      <AnimatePresence>
        {narrow && drawer && (
          <motion.button
            key="scrim"
            type="button"
            aria-label="Close sidebar"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawer(false)}
            className="absolute inset-0 z-10 cursor-default border-0"
            style={{ background: p.scrim }}
          />
        )}
      </AnimatePresence>

      {/* Main */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3" style={{ borderColor: p.border }}>
          {narrow && (
            <button type="button" onClick={() => setDrawer(true)} aria-label="Open chat history" aria-expanded={drawer} className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent outline-none focus-visible:ring-2" style={{ color: p.muted, ["--tw-ring-color" as string]: p.ring }}>
              {Icon.panel}
            </button>
          )}
          <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium" style={{ borderColor: p.border }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accent }} aria-hidden="true" />
            {model}
          </span>
          <span className="min-w-0 flex-1 truncate pl-1 text-[13.5px]" style={{ color: p.muted }}>
            {chat ? chat.title : "New chat"}
          </span>
          {chat && projectOf(chat.project) && (
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] @min-[520px]:flex sm:flex" style={{ background: p.hover, color: p.muted }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: projectOf(chat.project)!.color }} />
              {projectOf(chat.project)!.name}
            </span>
          )}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={chat?.id ?? "new"} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.18 }} className="mx-auto flex min-h-full max-w-[640px] flex-col px-4 py-6">
              {chat ? (
                <ul className="m-0 flex list-none flex-col gap-5 p-0" aria-live="polite">
                  {msgs.map((m) =>
                    m.from === "user" ? (
                      <li key={m.id} className="flex justify-end">
                        <span className="max-w-[85%] rounded-xl px-4 py-2.5 text-[14px] leading-[1.5]" style={{ background: p.user, border: `1px solid ${p.border}` }}>
                          {m.text}
                        </span>
                      </li>
                    ) : (
                      <li key={m.id} className="flex gap-3">
                        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] font-bold" style={{ borderColor: p.border, color: p.accent }} aria-hidden="true">
                          ✦
                        </span>
                        <span className="min-w-0 flex-1 text-[14px] leading-[1.65] whitespace-pre-line">{m.text}</span>
                      </li>
                    ),
                  )}
                  {typing && (
                    <li className="flex gap-3" aria-label="Assistant is typing">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] font-bold" style={{ borderColor: p.border, color: p.accent }} aria-hidden="true">
                        ✦
                      </span>
                      <span className="flex items-center gap-1 pt-2">
                        {[0, 1, 2].map((i) => (
                          <motion.span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: p.muted }} animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
                        ))}
                      </span>
                    </li>
                  )}
                </ul>
              ) : (
                <div className="my-auto text-center">
                  <p className="m-0 text-[24px] font-semibold tracking-[-0.02em]">What are we working on?</p>
                  <p className="m-0 mt-2 text-[14px]" style={{ color: p.muted }}>
                    {projectFilter ? `New chat in ${projectOf(projectFilter)?.name}` : "Start a chat, or pick one from your history."}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <form
          className="mx-auto mb-4 flex w-[calc(100%-32px)] max-w-[640px] shrink-0 items-center gap-2 rounded-xl border py-1.5 pr-1.5 pl-4"
          style={{ background: p.card, borderColor: p.border }}
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <label className="sr-only" htmlFor={`${uid}-composer`}>
            Message {model}
          </label>
          <input id={`${uid}-composer`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${model}`} className="h-9 min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.text }} />
          <button type="submit" disabled={!draft.trim() || typing} aria-label="Send" className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border-0 outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-35" style={{ background: p.on, color: p.onText, ["--tw-ring-color" as string]: p.ring }}>
            {Icon.send}
          </button>
        </form>

        {/* Undo toast */}
        <AnimatePresence>
          {toast && (
            <motion.div key={toast.n} role="status" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 8 }} className="absolute bottom-20 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-xl border py-2 pr-2 pl-3.5 text-[13px] whitespace-nowrap " style={{ background: p.menu, borderColor: p.border }}>
              Chat {toast.kind}
              <button type="button" onClick={undo} className="h-7 cursor-pointer rounded-lg border-0 px-2.5 text-[12.5px] font-semibold outline-none focus-visible:ring-2" style={{ background: p.accentSoft, color: p.accent, ["--tw-ring-color" as string]: p.ring }}>
                Undo
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
