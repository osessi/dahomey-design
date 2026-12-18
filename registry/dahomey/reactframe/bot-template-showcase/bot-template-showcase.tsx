"use client";

/**
 * Bot Template Showcase, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface BotTemplate {
  id: string;
  name: string;
  category: string;
  summary: string;
  /** Teams using it. */
  uses: number;
  /** Plain saving, e.g. "6 hours a week". */
  saves: string;
  tools: string[];
  /** What it does, in order. */
  steps: string[];
}

export interface BotTemplateShowcaseProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  templates?: BotTemplate[];
  onUse?: (template: BotTemplate) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ALL = "All";

const PALETTES = {
  dark: {
    bg: "var(--background)",
    cell: "var(--background)",
    hover: "var(--surface-1)",
    panel: "var(--surface-1)",
    tile: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 60%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    bg: "var(--surface-1)",
    cell: "var(--surface-1)",
    hover: "var(--background)",
    panel: "var(--surface-1)",
    tile: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    scrim: "rgba(255,255,255,0.6)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_TEMPLATES: BotTemplate[] = [
  {
    id: "triage",
    name: "Ticket triage",
    category: "Support",
    summary:
      "Reads new tickets, tags them and sends each one to the right team.",
    uses: 2140,
    saves: "9 hours a week",
    tools: ["Helpdesk", "Team chat"],
    steps: [
      "Read the new ticket",
      "Pick a tag and priority",
      "Assign it to a team",
      "Post urgent ones to the team chat",
    ],
  },
  {
    id: "refund",
    name: "Refund drafts",
    category: "Support",
    summary:
      "Checks the order and drafts a reply that follows your refund policy.",
    uses: 980,
    saves: "6 hours a week",
    tools: ["Helpdesk", "Orders"],
    steps: [
      "Find the order",
      "Check it against your policy",
      "Draft a reply",
      "Wait for your approval",
    ],
  },
  {
    id: "leads",
    name: "Lead research",
    category: "Sales",
    summary: "Turns a new signup into a short brief before your first call.",
    uses: 1630,
    saves: "4 hours a week",
    tools: ["CRM", "Web search"],
    steps: [
      "Read the signup",
      "Research the company",
      "Score the fit",
      "Add a brief to the CRM",
    ],
  },
  {
    id: "followup",
    name: "Deal follow-up",
    category: "Sales",
    summary: "Spots deals going quiet and drafts a nudge for the owner.",
    uses: 720,
    saves: "3 hours a week",
    tools: ["CRM", "Email"],
    steps: [
      "Find quiet deals",
      "Read the last emails",
      "Draft a follow-up",
      "Send it to the owner",
    ],
  },
  {
    id: "changelog",
    name: "Changelog writer",
    category: "Product",
    summary:
      "Turns merged pull requests into release notes people want to read.",
    uses: 1210,
    saves: "2 hours a week",
    tools: ["Code host", "Docs"],
    steps: [
      "Read merged changes",
      "Group them by feature",
      "Write the notes",
      "Open a draft",
    ],
  },
  {
    id: "feedback",
    name: "Feedback digest",
    category: "Product",
    summary: "Collects feedback from every channel into one weekly summary.",
    uses: 860,
    saves: "5 hours a week",
    tools: ["Helpdesk", "Team chat", "Docs"],
    steps: [
      "Gather this week's feedback",
      "Group it by theme",
      "Rank by volume",
      "Post the digest",
    ],
  },
  {
    id: "invoices",
    name: "Invoice matcher",
    category: "Finance",
    summary:
      "Matches invoices to orders and flags anything that doesn't add up.",
    uses: 540,
    saves: "7 hours a week",
    tools: ["Accounting", "Email"],
    steps: [
      "Read the invoice",
      "Find the matching order",
      "Flag differences",
      "Queue it for payment",
    ],
  },
  {
    id: "spend",
    name: "Spend watcher",
    category: "Finance",
    summary: "Warns you when a subscription or a team goes over budget.",
    uses: 410,
    saves: "2 hours a week",
    tools: ["Accounting", "Team chat"],
    steps: [
      "Check this week's spend",
      "Compare it to budget",
      "Find the cause",
      "Send a short alert",
    ],
  },
  {
    id: "onboard",
    name: "New hire setup",
    category: "Operations",
    summary: "Creates accounts and walks a new hire through their first week.",
    uses: 670,
    saves: "4 hours a week",
    tools: ["Directory", "Team chat"],
    steps: [
      "Create the accounts",
      "Add them to teams",
      "Send the welcome guide",
      "Check in on day three",
    ],
  },
];

export function BotTemplateShowcase({
  theme: themeProp,
  title = "Start from a template",
  subtitle = "Ready-made bots for the work your team repeats.",
  templates = DEFAULT_TEMPLATES,
  onUse,
  className,
  style,
  ...rest
}: BotTemplateShowcaseProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [category, setCategory] = React.useState(ALL);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState<string | null>(null);
  const [lastOpen, setLastOpen] = React.useState(templates[0]?.id ?? "");
  const [added, setAdded] = React.useState<string[]>([]);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  const categories = [ALL, ...new Set(templates.map((t) => t.category))];
  const needle = query.trim().toLowerCase();
  const matches = (t: BotTemplate, cat: string) =>
    (cat === ALL || t.category === cat) &&
    (!needle ||
      `${t.name} ${t.summary} ${t.tools.join(" ")}`
        .toLowerCase()
        .includes(needle));
  const count = (cat: string) =>
    templates.filter((t) => matches(t, cat)).length;
  // Matches come first and the rest stay in the grid unseen, so filtering never changes the height.
  const ordered = [
    ...templates.filter((t) => matches(t, category)),
    ...templates.filter((t) => !matches(t, category)),
  ];
  const shownCount = count(category);
  const current = templates.find((t) => t.id === lastOpen);
  const isOpen = open !== null;

  React.useEffect(() => {
    if (isOpen) closeRef.current?.focus();
  }, [isOpen]);

  const show = (id: string) => {
    setLastOpen(id);
    setOpen(id);
  };

  const use = () => {
    if (!current) return;
    setAdded((prev) =>
      prev.includes(current.id) ? prev : [...prev, current.id],
    );
    onUse?.(current);
  };

  return (
    <section
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(null);
      }}
      className={`@container relative w-full overflow-hidden ${className ?? ""}`}
      style={{ background: c.bg, color: c.text, fontFamily: FONT, ...style }}
      {...rest}
    >
      <div inert={isOpen}>
        <header className="px-5 pt-8 pb-5 @3xl:px-8">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              <h2 className="m-0 text-[32px] leading-[38px] font-[510] tracking-[-0.022em]">
                {title}
              </h2>
              <p
                className="m-0 mt-2 text-[14px] leading-[22px] tracking-[-0.011em]"
                style={{ color: c.sub }}
              >
                {subtitle}
              </p>
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search templates"
              placeholder="Search templates"
              className="h-9 w-full rounded-full border bg-transparent px-3.5 text-[16px] tracking-[-0.011em] outline-none focus:border-brand-2 @3xl:w-[240px] @3xl:text-[13px]"
              style={{ borderColor: c.border, color: c.text }}
            />
          </div>
          <div
            role="group"
            aria-label="Category"
            className="mt-5 flex flex-wrap gap-1.5"
          >
            {categories.map((cat) => {
              const on = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-category={cat}
                  aria-pressed={on}
                  onClick={() => setCategory(cat)}
                  className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                  style={{
                    background: on ? c.chip : "transparent",
                    color: on ? c.text : c.sub,
                  }}
                >
                  {cat}
                  <span className="tabular-nums" style={{ color: c.sub }}>
                    {count(cat)}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        <div className="relative">
          <div
            className="grid gap-px border-y @xl:grid-cols-2 @3xl:grid-cols-3"
            style={{ background: c.border, borderColor: c.border }}
          >
            {ordered.map((t, i) => {
              const visible = i < shownCount;
              const done = added.includes(t.id);
              return (
                <div
                  key={t.id}
                  className="min-w-0"
                  style={{ background: c.cell }}
                >
                  <button
                    type="button"
                    data-template={t.id}
                    tabIndex={visible ? 0 : -1}
                    aria-hidden={!visible}
                    onClick={() => show(t.id)}
                    className={`flex size-full min-w-0 cursor-pointer flex-col border-0 p-5 text-left outline-none focus-visible:z-[1] focus-visible:ring-2 focus-visible:ring-brand-2 focus-visible:ring-inset motion-safe:transition-colors motion-safe:duration-150 @3xl:p-6 ${visible ? "" : "invisible"}`}
                    style={{ background: c.cell }}
                    onPointerEnter={(e) => {
                      e.currentTarget.style.background = c.hover;
                    }}
                    onPointerLeave={(e) => {
                      e.currentTarget.style.background = c.cell;
                    }}
                  >
                    <span className="flex w-full items-center justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className="flex items-center justify-center rounded-lg text-[14px] leading-[20px] font-[590]"
                        style={{
                          width: 34,
                          height: 34,
                          background: c.tile,
                          color: ACCENT,
                        }}
                      >
                        {t.name.slice(0, 1)}
                      </span>
                      <span
                        className="text-[12px] leading-[16px] tracking-[-0.005em]"
                        style={{ color: done ? GREEN : c.faint }}
                      >
                        {done ? "Added" : t.category}
                      </span>
                    </span>
                    <span
                      className="mt-3 block text-[15px] leading-[22px] font-[510] tracking-[-0.012em]"
                      style={{ color: c.text }}
                    >
                      {t.name}
                    </span>
                    <span
                      className="mt-1 block text-[13px] leading-[20px] tracking-[-0.011em]"
                      style={{ color: c.sub }}
                    >
                      {t.summary}
                    </span>
                    <span
                      className="mt-auto block pt-3 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                      style={{ color: c.faint }}
                    >
                      {t.uses.toLocaleString("en-US")} teams, saves {t.saves}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          {shownCount === 0 && (
            <p
              className="absolute inset-x-0 top-16 m-0 text-center text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              No templates match that.
            </p>
          )}
        </div>
      </div>

      {/* The panel opens over the block, so it never pushes the grid around. */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(null)}
        className="absolute inset-0 motion-safe:transition-opacity motion-safe:duration-200"
        style={{
          background: c.scrim,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
        }}
      />
      <aside
        aria-label={current?.name}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className="absolute top-0 right-0 bottom-0 flex w-full flex-col border-l motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] @3xl:w-[400px]"
        style={{
          background: c.panel,
          borderColor: c.border,
          transform: isOpen ? "none" : "translateX(100%)",
        }}
      >
        {current && (
          <>
            <div className="flex items-center justify-between gap-3 p-5 pb-3">
              <span
                className="text-[13px] leading-[20px] tracking-[-0.011em]"
                style={{ color: c.faint }}
              >
                {current.category}
              </span>
              <button
                ref={closeRef}
                type="button"
                data-close=""
                aria-label="Close"
                onClick={() => setOpen(null)}
                className={`flex cursor-pointer items-center justify-center rounded-full border-0 ${RING}`}
                style={{
                  width: 30,
                  height: 30,
                  background: c.chip,
                  color: c.sub,
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  className="block"
                >
                  <path
                    d="m4.5 4.5 7 7m0-7-7 7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5">
              <h3 className="m-0 text-[24px] leading-[30px] font-[590] tracking-[-0.018em]">
                {current.name}
              </h3>
              <p
                className="m-0 mt-2 text-[14px] leading-[22px] tracking-[-0.011em]"
                style={{ color: c.soft }}
              >
                {current.summary}
              </p>
              <p
                className="m-0 mt-5 text-[12px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.faint }}
              >
                What it does
              </p>
              <ol className="m-0 mt-2 list-none p-0">
                {current.steps.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-center gap-3 border-t py-2.5 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                    style={{ borderColor: c.border, color: c.soft }}
                  >
                    <span
                      className="shrink-0 text-[12px] leading-[16px] tabular-nums"
                      style={{ color: c.faint, width: 12 }}
                    >
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <p
                className="m-0 mt-5 text-[12px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.faint }}
              >
                Connects to
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {current.tools.map((tool) => (
                  <span
                    key={tool}
                    className="flex h-7 items-center rounded-full px-3 text-[12.5px] leading-[18px] tracking-[-0.008em]"
                    style={{ background: c.chip, color: c.soft }}
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-5">
              <p
                className="m-0 mb-3 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
                style={{ color: c.sub }}
              >
                Saves about {current.saves}
              </p>
              <button
                type="button"
                data-use=""
                onClick={use}
                disabled={added.includes(current.id)}
                className={`h-10 w-full cursor-pointer rounded-full border-0 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
                style={{
                  background: added.includes(current.id) ? c.chip : c.btn,
                  color: added.includes(current.id) ? GREEN : c.btnText,
                }}
              >
                {added.includes(current.id)
                  ? "Added to workspace"
                  : "Use this template"}
              </button>
            </div>
          </>
        )}
      </aside>
    </section>
  );
}
