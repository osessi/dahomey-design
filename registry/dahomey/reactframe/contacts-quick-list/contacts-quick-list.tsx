"use client";

/**
 * Contacts Quick List, from ReactFrame (https://reactframe.com).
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

export interface Contact {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  localTime: string;
  presence: "online" | "away" | "offline";
  color: string;
  favorite?: boolean;
  lastContact?: string;
}

export interface ContactsQuickListProps {
  contacts?: Contact[];
  onMessage?: (c: Contact) => void;
  onCall?: (c: Contact) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", raised: "var(--surface-2)", well: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 5%, transparent)", sel: "color-mix(in srgb, var(--foreground) 8%, transparent)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", input: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", star: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 42%, transparent)", card: "var(--surface-1)", raised: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", sel: "color-mix(in srgb, var(--foreground) 7%, transparent)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", input: "var(--background)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", star: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const C = (id: string, name: string, title: string, company: string, location: string, localTime: string, presence: Contact["presence"], color: string, favorite = false, lastContact = "") => ({
  id,
  name,
  title,
  company,
  location,
  localTime,
  presence,
  color,
  favorite,
  lastContact,
  email: `${name.split(" ")[0].toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
  phone: (() => {
    const h = [...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 99991, 7);
    return `+49 30 ${String(2000 + (h % 8000)).padStart(4, "0")} ${String(1000 + ((h * 7) % 9000)).padStart(4, "0")}`;
  })(),
});
const CONTACTS: Contact[] = [
  C("c1", "Ibrahim Padonou", "Head of Design", "Halden", "Berlin", "09:42", "online", "var(--brand-2)", true, "Today"),
  C("c2", "Brice Hountondji", "Account Executive", "Atlantique", "Madrid", "09:42", "away", "var(--primary)", false, "Mon"),
  C("c3", "Céline Hountondji", "Product Manager", "Lagune", "Paris", "09:42", "online", "var(--brand-2)", true, "Yesterday"),
  C("c4", "Inès Tchibozo", "Engineering Lead", "Kiteworks", "Tokyo", "17:42", "offline", "var(--brand-3)", false, "Oct 28"),
  C("c5", "Pascal Hounsa", "Founder", "Orbitly", "Istanbul", "11:42", "online", "var(--primary)", true, "Today"),
  C("c6", "Bintou Codjia", "CFO", "Halden", "Munich", "09:42", "offline", "var(--primary)", false, "Oct 21"),
  C("c7", "Serge Adjaho", "Data Scientist", "Pellucid", "Singapore", "16:42", "away", "var(--brand-3)", false, "Oct 30"),
  C("c8", "Edwige Fanou", "Sales Director", "Lagune", "Lyon", "09:42", "online", "var(--destructive)", false, "Tue"),
  C("c9", "Félicien Akpo", "Customer Success", "Atlantique", "Dublin", "08:42", "online", "var(--brand-3)", false, "Today"),
  C("c10", "Ezin Tchibozo", "Staff Engineer", "Kiteworks", "Oslo", "09:42", "offline", "var(--brand-2)", false, "Sep 30"),
  C("c11", "Prisca Padonou", "Brand Designer", "Orbitly", "Osaka", "17:42", "away", "var(--brand-2)", false, "Oct 12"),
  C("c12", "Romaric Bello", "Operations", "Pellucid", "Milan", "09:42", "online", "var(--brand-3)", false, "Wed"),
  C("c13", "Elodie Tchibozo", "VP Marketing", "Halden", "London", "08:42", "online", "var(--primary)", true, "Yesterday"),
  C("c14", "Clarisse Houngbo", "Recruiter", "Lagune", "Zurich", "09:42", "offline", "var(--primary)", false, "Oct 2"),
  C("c15", "Armel Hountondji", "Legal Counsel", "Atlantique", "New York", "03:42", "offline", "var(--brand-2)", false, "Oct 25"),
  C("c16", "Yao Tchibozo", "Solutions Architect", "Kiteworks", "Bangalore", "14:12", "online", "var(--brand-3)", false, "Thu"),
];
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
const PATHS = {
  msg: "M4 5h16v11H8l-4 4z",
  call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  back: "M15 18 9 12l6-6",
};
function Icon({ d, size = 15, fill = false }: { d: string; size?: number; fill?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function ContactsQuickList({ contacts: initial = CONTACTS, onMessage, onCall, theme: themeProp, className }: ContactsQuickListProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [contacts, setContacts] = React.useState(initial);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<"all" | "favorites" | "online">("all");
  const [selected, setSelected] = React.useState<string | null>("c3");
  const [mobileDetail, setMobileDetail] = React.useState(false);
  const [copied, setCopied] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1400);
    return () => clearTimeout(t);
  }, [copied]);
  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const q = query.trim().toLowerCase();
  const shown = contacts
    .filter((c) => (filter === "favorites" ? c.favorite : filter === "online" ? c.presence === "online" : true))
    .filter((c) => !q || `${c.name} ${c.company} ${c.title}`.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  const groups = shown.reduce<Record<string, Contact[]>>((acc, c) => {
    (acc[c.name[0].toUpperCase()] ??= []).push(c);
    return acc;
  }, {});
  const letters = Object.keys(groups);
  const favorites = contacts.filter((c) => c.favorite);
  const current = contacts.find((c) => c.id === selected) ?? null;
  const onlineCount = contacts.filter((c) => c.presence === "online").length;

  const jump = (l: string) => {
    const box = listRef.current;
    const el = box?.querySelector<HTMLElement>(`[data-letter="${l}"]`);
    if (box && el) box.scrollTop = el.offsetTop - box.offsetTop;
  };
  const toggleFav = (id: string) => setContacts((list) => list.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)));
  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(key);
  };
  const pick = (id: string) => {
    setSelected(id);
    setMobileDetail(true);
  };
  const onKeyList = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = shown.findIndex((c) => c.id === selected);
    const next = shown[Math.min(shown.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (!next) return;
    setSelected(next.id);
    listRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus();
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const dot = (c: Contact) => (c.presence === "online" ? p.green : c.presence === "away" ? p.amber : p.faint);
  const avatar = (c: Contact, size: number) => (
    <span className="relative block shrink-0" style={{ width: size, height: size }}>
      <span className="grid h-full w-full place-items-center rounded-full font-semibold text-foreground" style={{ background: c.color, fontSize: size * 0.36 }} aria-hidden="true">
        {initials(c.name)}
      </span>
      <span className="absolute right-0 bottom-0 rounded-full border-2" style={{ width: Math.max(9, size * 0.26), height: Math.max(9, size * 0.26), background: dot(c), borderColor: p.card }} aria-hidden="true" />
    </span>
  );
  const iconBtn = cn("grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent transition-colors", focus);

  return (
    <section className={cn("@container relative w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-4xl px-4 py-10 @[640px]:px-6">
        <div className="grid h-[600px] grid-cols-1 overflow-hidden rounded-xl border @[720px]:grid-cols-[340px_minmax(0,1fr)]" style={{ background: p.card, borderColor: p.border }}>
          {/* List */}
          <div className={cn("min-h-0 flex-col border-r", mobileDetail ? "hidden @[720px]:flex" : "flex")} style={{ borderColor: p.border }}>
            <div className="border-b p-3.5" style={{ borderColor: p.border }}>
              <div className="flex items-baseline justify-between">
                <h2 className="m-0 text-[15px] font-semibold">Contacts</h2>
                <span className="text-[12px] tabular-nums" style={{ color: p.faint }}>
                  {onlineCount} online
                </span>
              </div>
              <label className="mt-3 flex h-9 items-center gap-2 rounded-lg border px-2.5 focus-within:ring-2" style={{ borderColor: p.border, background: p.input, color: p.faint, ...ring }}>
                <Icon d={PATHS.search} size={14} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or company" aria-label="Search contacts" className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] outline-none" style={{ color: p.text }} />
                {query && (
                  <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className={cn("cursor-pointer border-0 bg-transparent p-0 text-[14px] leading-none", focus)} style={{ color: p.faint, ...ring }}>
                    ×
                  </button>
                )}
              </label>
              <div role="tablist" aria-label="Filter contacts" className="mt-2.5 flex gap-1">
                {(["all", "favorites", "online"] as const).map((f) => (
                  <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={cn("relative h-7 cursor-pointer rounded-md border-0 bg-transparent px-2.5 text-[12px] font-medium capitalize", focus)} style={{ color: filter === f ? p.text : p.muted, ...ring }}>
                    {filter === f && <motion.span layoutId={reduce ? undefined : "cql-filter"} className="absolute inset-0 rounded-md" style={{ background: p.sel }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                    <span className="relative">{f}</span>
                  </button>
                ))}
              </div>
            </div>

            {filter === "all" && !q && favorites.length > 0 && (
              <div className="border-b px-3.5 py-3" style={{ borderColor: p.border }}>
                <p className="m-0 mb-2 text-[11px] font-medium tracking-[0.06em] uppercase" style={{ color: p.faint }}>
                  Favorites
                </p>
                <ul className="m-0 flex list-none gap-3 overflow-x-auto p-0 [scrollbar-width:none]">
                  <AnimatePresence initial={false}>
                    {favorites.map((c) => (
                      <motion.li key={c.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.6 }}>
                        <button type="button" onClick={() => pick(c.id)} className={cn("flex w-12 cursor-pointer flex-col items-center gap-1 rounded-lg border-0 bg-transparent p-0", focus)} style={{ color: p.muted, ...ring }} aria-label={`${c.name}, ${c.presence}`}>
                          <span className="block rounded-full p-0.5" style={{ boxShadow: selected === c.id ? `0 0 0 2px ${p.text}` : "none" }}>
                            {avatar(c, 38)}
                          </span>
                          <span className="w-full truncate text-center text-[11px]">{c.name.split(" ")[0]}</span>
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            )}

            <div className="relative flex min-h-0 flex-1">
              <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]" role="listbox" aria-label="Contacts" tabIndex={-1} onKeyDown={onKeyList}>
                {letters.length === 0 && (
                  <p className="m-0 px-4 py-10 text-center text-[13px]" style={{ color: p.faint }}>
                    No contacts match “{query}”
                  </p>
                )}
                {letters.map((l) => (
                  <div key={l} role="group" aria-label={l}>
                    <div data-letter={l} className="sticky top-0 z-[1] px-4 py-1 text-[11px] font-semibold" style={{ background: p.card, color: p.faint }}>
                      {l}
                    </div>
                    {groups[l].map((c) => {
                      const sel = c.id === selected;
                      return (
                        <div
                          key={c.id}
                          data-id={c.id}
                          role="option"
                          aria-selected={sel}
                          tabIndex={sel || (!selected && c === shown[0]) ? 0 : -1}
                          onClick={() => pick(c.id)}
                          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick(c.id))}
                          className={cn("group mx-1.5 flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 transition-colors", focus)}
                          style={{ background: sel ? p.sel : "transparent", ...ring }}
                          onMouseEnter={(e) => !sel && (e.currentTarget.style.background = p.hover)}
                          onMouseLeave={(e) => !sel && (e.currentTarget.style.background = "transparent")}
                        >
                          {avatar(c, 34)}
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 text-[13.5px] font-medium">
                              <span className="truncate">{c.name}</span>
                              {c.favorite && (
                                <span style={{ color: p.star }}>
                                  <Icon d={PATHS.star} size={11} fill />
                                </span>
                              )}
                            </span>
                            <span className="block truncate text-[12px]" style={{ color: p.faint }}>
                              {c.title} · {c.company}
                            </span>
                          </span>
                          <span className="flex gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100" style={sel ? { opacity: 1 } : undefined}>
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onMessage?.(c);
                                setToast(`Message to ${c.name.split(" ")[0]}`);
                              }}
                              aria-label={`Message ${c.name}`}
                              className={cn(iconBtn, "h-7 w-7")}
                              style={{ color: p.muted, ...ring }}
                            >
                              <Icon d={PATHS.msg} size={14} />
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onCall?.(c);
                                setToast(`Calling ${c.name.split(" ")[0]}…`);
                              }}
                              aria-label={`Call ${c.name}`}
                              className={cn(iconBtn, "h-7 w-7")}
                              style={{ color: p.muted, ...ring }}
                            >
                              <Icon d={PATHS.call} size={14} />
                            </button>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              {letters.length > 4 && (
                <nav aria-label="Jump to letter" className="flex w-5 shrink-0 flex-col items-center justify-center gap-0.5 py-2">
                  {letters.map((l) => (
                    <button key={l} type="button" onClick={() => jump(l)} aria-label={`Jump to ${l}`} className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[10px] leading-[14px] font-semibold", focus)} style={{ color: p.faint, ...ring }}>
                      {l}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          </div>

          {/* Detail */}
          <div className={cn("min-h-0 flex-col overflow-y-auto", mobileDetail ? "flex" : "hidden @[720px]:flex")} aria-live="polite">
            {current ? (
              <motion.div key={current.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex flex-col">
                <div className="flex items-center gap-2 px-3 pt-3 @[720px]:hidden">
                  <button type="button" onClick={() => setMobileDetail(false)} className={cn("flex h-8 cursor-pointer items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-[13px]", focus)} style={{ color: p.muted, ...ring }}>
                    <Icon d={PATHS.back} size={14} /> All contacts
                  </button>
                </div>
                <div className="flex flex-col items-center px-6 pt-6 pb-5 text-center @[720px]:pt-10">
                  {avatar(current, 76)}
                  <h3 className="m-0 mt-3.5 text-[19px] font-semibold">{current.name}</h3>
                  <p className="m-0 mt-0.5 text-[13px]" style={{ color: p.muted }}>
                    {current.title} at {current.company}
                  </p>
                  <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[12px]" style={{ color: p.faint }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot(current) }} />
                    <span className="capitalize">{current.presence}</span> · {current.localTime} local time in {current.location}
                  </p>
                  <div className="mt-5 flex gap-2">
                    {[
                      { k: "msg", label: "Message", d: PATHS.msg, run: () => (onMessage?.(current), setToast(`Message to ${current.name.split(" ")[0]}`)) },
                      { k: "call", label: "Call", d: PATHS.call, run: () => (onCall?.(current), setToast(`Calling ${current.name.split(" ")[0]}…`)) },
                      { k: "mail", label: "Email", d: PATHS.mail, run: () => setToast(`Draft to ${current.email}`) },
                    ].map((a) => (
                      <button key={a.k} type="button" onClick={a.run} className={cn("flex w-[76px] cursor-pointer flex-col items-center gap-1.5 rounded-xl border py-2.5 text-[12px] transition-colors", focus)} style={{ borderColor: p.border, background: p.well, color: p.text, ...ring }}>
                        <Icon d={a.d} size={16} />
                        {a.label}
                      </button>
                    ))}
                    <button type="button" onClick={() => toggleFav(current.id)} aria-pressed={!!current.favorite} className={cn("flex w-[76px] cursor-pointer flex-col items-center gap-1.5 rounded-xl border py-2.5 text-[12px] transition-colors", focus)} style={{ borderColor: current.favorite ? `color-mix(in srgb, ${p.star} 40%, transparent)` : p.border, background: current.favorite ? `color-mix(in srgb, ${p.star} 7.8%, transparent)` : p.well, color: current.favorite ? p.star : p.text, ...ring }}>
                      <motion.span key={String(current.favorite)} initial={reduce || !current.favorite ? false : { scale: 0.4, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="grid">
                        <Icon d={PATHS.star} size={16} fill={current.favorite} />
                      </motion.span>
                      {current.favorite ? "Favorited" : "Favorite"}
                    </button>
                  </div>
                </div>
                <dl className="m-0 mx-5 mb-5 divide-y rounded-xl border" style={{ borderColor: p.border }}>
                  {[
                    { k: "email", label: "Email", value: current.email },
                    { k: "phone", label: "Phone", value: current.phone },
                    { k: "company", label: "Company", value: current.company },
                    { k: "last", label: "Last contact", value: current.lastContact || "—" },
                  ].map((row) => (
                    <div key={row.k} className="flex items-center gap-3 px-4 py-3" style={{ borderColor: p.border }}>
                      <dt className="w-24 shrink-0 text-[12px]" style={{ color: p.faint }}>
                        {row.label}
                      </dt>
                      <dd className="m-0 min-w-0 flex-1 truncate text-[13px]">{row.value}</dd>
                      {(row.k === "email" || row.k === "phone") && (
                        <button type="button" onClick={() => copy(row.value, `${current.id}-${row.k}`)} aria-label={`Copy ${row.label.toLowerCase()}`} className={cn("flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 text-[11.5px]", focus)} style={{ color: copied === `${current.id}-${row.k}` ? p.green : p.faint, ...ring }}>
                          {copied === `${current.id}-${row.k}` ? "✓ Copied" : <Icon d={PATHS.copy} size={13} />}
                        </button>
                      )}
                    </div>
                  ))}
                </dl>
              </motion.div>
            ) : (
              <p className="m-auto text-[13px]" style={{ color: p.faint }}>
                Select a contact
              </p>
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast} role="status" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full border px-3.5 py-1.5 text-[12.5px] " style={{ background: p.raised, borderColor: p.border, color: p.text }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default ContactsQuickList;
