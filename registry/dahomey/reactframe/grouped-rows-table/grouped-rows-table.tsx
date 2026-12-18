"use client";

/**
 * Grouped Rows Table, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TableTheme = "dark" | "light";
export type DealStage =
  "Lead" | "Qualified" | "Proposal" | "Negotiation" | "Won";

export interface Deal {
  company: string;
  owner: string;
  stage: DealStage;
  value: number;
  /** Chance of closing, 0–1. */
  probability: number;
  close: string;
}

export type GroupKey = "stage" | "owner" | "none";

export interface GroupedRowsTableProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: TableTheme;
  title?: string;
  subtitle?: string;
  deals?: Deal[];
  /** Field to group by at first. */
  groupBy?: GroupKey;
  /** Height of the scroll area, in px. */
  height?: number;
  currency?: string;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 38%, transparent)",
    head: "var(--surface-1)",
    group: "var(--surface-2)",
    hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 8%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    head: "var(--background)",
    group: "var(--surface-2)",
    hover: "color-mix(in srgb, var(--foreground) 2%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 8%, transparent)",
  },
};

const STAGES: DealStage[] = [
  "Lead",
  "Qualified",
  "Proposal",
  "Negotiation",
  "Won",
];
const STAGE_COLOR: Record<TableTheme, Record<DealStage, string>> = {
  dark: {
    Lead: "var(--muted-foreground)",
    Qualified: "var(--primary)",
    Proposal: "var(--brand-2)",
    Negotiation: "var(--primary)",
    Won: "var(--brand-3)",
  },
  light: {
    Lead: "var(--muted-foreground)",
    Qualified: "var(--primary)",
    Proposal: "var(--brand-2)",
    Negotiation: "var(--primary)",
    Won: "var(--brand-3)",
  },
};

const DEFAULT_DEALS: Deal[] = [
  {
    company: "Atlantique Fret",
    owner: "Sèna Fanou",
    stage: "Negotiation",
    value: 84000,
    probability: 0.7,
    close: "Nov 28",
  },
  {
    company: "Santé Lagune",
    owner: "Mariam Adjaho",
    stage: "Proposal",
    value: 126000,
    probability: 0.45,
    close: "Dec 12",
  },
  {
    company: "Kanat Air",
    owner: "Sèna Fanou",
    stage: "Won",
    value: 58000,
    probability: 1,
    close: "Nov 3",
  },
  {
    company: "Copperwick",
    owner: "Kodjo Codjia",
    stage: "Qualified",
    value: 22000,
    probability: 0.25,
    close: "Jan 9",
  },
  {
    company: "Graphline",
    owner: "Mariam Adjaho",
    stage: "Negotiation",
    value: 64000,
    probability: 0.65,
    close: "Nov 30",
  },
  {
    company: "Golfe Fret",
    owner: "Kodjo Codjia",
    stage: "Lead",
    value: 18000,
    probability: 0.1,
    close: "Feb 2",
  },
  {
    company: "Sora Robotics",
    owner: "Adjoa Akpo",
    stage: "Proposal",
    value: 92000,
    probability: 0.5,
    close: "Dec 19",
  },
  {
    company: "Lumen Grid",
    owner: "Adjoa Akpo",
    stage: "Won",
    value: 41000,
    probability: 1,
    close: "Oct 29",
  },
  {
    company: "Paloma Foods",
    owner: "Sèna Fanou",
    stage: "Qualified",
    value: 15500,
    probability: 0.3,
    close: "Jan 16",
  },
  {
    company: "Banque du Golfe",
    owner: "Mariam Adjaho",
    stage: "Lead",
    value: 210000,
    probability: 0.08,
    close: "Mar 6",
  },
  {
    company: "Fjord Analytics",
    owner: "Kodjo Codjia",
    stage: "Proposal",
    value: 36000,
    probability: 0.55,
    close: "Dec 5",
  },
  {
    company: "Mesa Mobility",
    owner: "Adjoa Akpo",
    stage: "Negotiation",
    value: 47000,
    probability: 0.75,
    close: "Nov 21",
  },
];

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

export function GroupedRowsTable({
  theme: themeProp,
  title = "Pipeline",
  subtitle = "Group deals by stage or owner, fold groups you don't need",
  deals = DEFAULT_DEALS,
  groupBy: initialGroup = "stage",
  height = 440,
  currency = "$",
  className,
  style,
  ...props
}: GroupedRowsTableProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const compact = width > 0 && width < 620;
  const [groupBy, setGroupBy] = React.useState<GroupKey>(initialGroup);
  const [closed, setClosed] = React.useState<Set<string>>(new Set());
  const money = (v: number) =>
    `${currency}${v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v >= 1000 ? `${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}K` : v}`;
  const stageColor = STAGE_COLOR[theme];

  const groups = React.useMemo(() => {
    if (groupBy === "none")
      return [
        {
          key: "All deals",
          rows: [...deals].sort((a, b) => b.value - a.value),
        },
      ];
    const keys =
      groupBy === "stage"
        ? STAGES.filter((s) => deals.some((d) => d.stage === s))
        : [...new Set(deals.map((d) => d.owner))].sort();
    return keys.map((k) => ({
      key: k,
      rows: deals
        .filter((d) => d[groupBy] === k)
        .sort((a, b) => b.value - a.value),
    }));
  }, [deals, groupBy]);
  const total = deals.reduce((s, d) => s + d.value, 0);
  const weighted = deals.reduce((s, d) => s + d.value * d.probability, 0);
  const allClosed = groups.every((g) => closed.has(g.key));
  const cols = compact
    ? "grid-cols-[1fr_auto]"
    : "grid-cols-[1.6fr_1.2fr_1fr_100px_90px_80px]";

  return (
    <div
      ref={boxRef}
      className={cn("w-full overflow-hidden rounded-xl", className)}
      style={{
        background: pal.card,
        border: `1px solid ${pal.border}`,
        color: pal.text,
        fontFamily: "var(--font-sans)",
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          {subtitle && (
            <p className="mt-1 text-[12.5px]" style={{ color: pal.sub }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex gap-5 text-right">
          <div>
            <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">
              {money(total)}
            </p>
            <p className="mt-0.5 text-[11px]" style={{ color: pal.sub }}>
              Pipeline
            </p>
          </div>
          <div>
            <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">
              {money(Math.round(weighted))}
            </p>
            <p className="mt-0.5 text-[11px]" style={{ color: pal.sub }}>
              Weighted
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 sm:px-6">
        <div
          role="radiogroup"
          aria-label="Group by"
          className="flex items-center gap-1 rounded-full p-0.5 text-[12px] font-medium"
          style={{ background: pal.chip }}
        >
          <span className="px-2 text-[11px]" style={{ color: pal.faint }}>
            Group by
          </span>
          {(["stage", "owner", "none"] as const).map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={groupBy === g}
              onClick={() => {
                setGroupBy(g);
                setClosed(new Set());
              }}
              className="cursor-pointer rounded-full px-2.5 py-1 capitalize transition-colors"
              style={{
                background: groupBy === g ? pal.card : "transparent",
                color: groupBy === g ? pal.text : pal.sub,
                boxShadow: groupBy === g ? "0 1px 2px color-mix(in srgb, var(--foreground) 20%, transparent)" : "none",
              }}
            >
              {g}
            </button>
          ))}
        </div>
        {groupBy !== "none" && (
          <button
            type="button"
            onClick={() =>
              setClosed(
                allClosed ? new Set() : new Set(groups.map((g) => g.key)),
              )
            }
            className="cursor-pointer text-[12px] font-medium"
            style={{ color: pal.sub }}
          >
            {allClosed ? "Expand all" : "Collapse all"}
          </button>
        )}
      </div>

      <div
        role="table"
        aria-label={title}
        className="relative overflow-y-auto border-t"
        style={{ maxHeight: height, borderColor: pal.border }}
      >
        <div role="rowgroup" className="sticky top-0 z-20">
          <div
            role="row"
            className={cn(
              "grid items-center gap-3 border-b px-5 py-2.5 text-[11px] font-medium tracking-[0.04em] uppercase sm:px-6",
              cols,
            )}
            style={{
              borderColor: pal.border,
              background: pal.head,
              color: pal.faint,
            }}
          >
            <span role="columnheader">Company</span>
            {compact ? (
              <span role="columnheader" className="text-right">
                Value
              </span>
            ) : (
              <>
                <span role="columnheader">Owner</span>
                <span role="columnheader">Stage</span>
                <span role="columnheader" className="text-right">
                  Value
                </span>
                <span role="columnheader" className="text-right">
                  Chance
                </span>
                <span role="columnheader" className="text-right">
                  Close
                </span>
              </>
            )}
          </div>
        </div>
        {groups.map((g) => {
          const isClosed = closed.has(g.key);
          const sum = g.rows.reduce((s, d) => s + d.value, 0);
          const w = g.rows.reduce((s, d) => s + d.value * d.probability, 0);
          const dot =
            groupBy === "stage" ? stageColor[g.key as DealStage] : undefined;
          return (
            <div
              key={g.key}
              role="rowgroup"
              aria-label={`${g.key}, ${g.rows.length} deals`}
            >
              {groupBy !== "none" && (
                // The group header sticks under the column header while its rows scroll past.
                <div
                  role="row"
                  className="sticky top-[37px] z-10 border-b"
                  style={{ borderColor: pal.border, background: pal.group }}
                >
                  <div role="cell" className="px-3 py-2 sm:px-4">
                    <button
                      type="button"
                      aria-expanded={!isClosed}
                      onClick={() =>
                        setClosed((prev) => {
                          const next = new Set(prev);
                          if (next.has(g.key)) next.delete(g.key);
                          else next.add(g.key);
                          return next;
                        })
                      }
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-left"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-200"
                        style={{
                          transform: isClosed ? "rotate(-90deg)" : "none",
                          color: pal.sub,
                        }}
                      >
                        <path
                          d="M3 4.5l3 3 3-3"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      {dot ? (
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: dot }}
                        />
                      ) : (
                        <span
                          className="grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-semibold"
                          style={{ background: pal.chip }}
                        >
                          {g.key
                            .split(" ")
                            .map((x) => x[0])
                            .join("")}
                        </span>
                      )}
                      <span className="text-[13px] font-semibold">{g.key}</span>
                      <span
                        className="rounded-full px-1.5 text-[11px] tabular-nums"
                        style={{ background: pal.chip, color: pal.sub }}
                      >
                        {g.rows.length}
                      </span>
                      <span
                        className="ml-auto flex items-center gap-4 text-[12px] tabular-nums"
                        style={{ color: pal.sub }}
                      >
                        <span>
                          <b style={{ color: pal.text }}>{money(sum)}</b>
                        </span>
                        {!compact && (
                          <span>weighted {money(Math.round(w))}</span>
                        )}
                        {!compact && (
                          <span
                            className="h-1.5 w-20 overflow-hidden rounded-full"
                            style={{ background: pal.track }}
                            title={`${((sum / total) * 100).toFixed(0)}% of pipeline`}
                          >
                            <span
                              className="block h-full rounded-full"
                              style={{
                                width: `${(sum / total) * 100}%`,
                                background: dot ?? pal.sub,
                              }}
                            />
                          </span>
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              )}
              <div
                className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
                style={{ gridTemplateRows: isClosed ? "0fr" : "1fr" }}
                inert={isClosed}
              >
                <div className="overflow-hidden">
                  {g.rows.map((d) => (
                    <div
                      key={d.company}
                      role="row"
                      className={cn(
                        "grid items-center gap-3 border-b px-5 py-2.5 text-[13px] transition-colors sm:px-6",
                        cols,
                      )}
                      style={{ borderColor: pal.border }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = pal.hover)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "")
                      }
                    >
                      <span
                        role="cell"
                        className={cn("min-w-0", groupBy !== "none" && "pl-7")}
                      >
                        <span className="block truncate font-medium">
                          {d.company}
                        </span>
                        {compact && (
                          <span
                            className="block truncate text-[11.5px]"
                            style={{ color: pal.sub }}
                          >
                            {groupBy === "owner" ? d.stage : d.owner} ·{" "}
                            {d.close}
                          </span>
                        )}
                      </span>
                      {compact ? (
                        <span
                          role="cell"
                          className="text-right font-semibold tabular-nums"
                        >
                          {money(d.value)}
                        </span>
                      ) : (
                        <>
                          <span
                            role="cell"
                            className="truncate"
                            style={{ color: pal.sub }}
                          >
                            {d.owner}
                          </span>
                          <span role="cell">
                            <span
                              className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px]"
                              style={{
                                background: `color-mix(in srgb, ${stageColor[d.stage]} 11%, transparent)`,
                                color: stageColor[d.stage],
                              }}
                            >
                              <span
                                className="size-1.5 rounded-full"
                                style={{ background: stageColor[d.stage] }}
                              />
                              {d.stage}
                            </span>
                          </span>
                          <span
                            role="cell"
                            className="text-right font-semibold tabular-nums"
                          >
                            {money(d.value)}
                          </span>
                          <span
                            role="cell"
                            className="text-right tabular-nums"
                            style={{ color: pal.sub }}
                          >
                            {Math.round(d.probability * 100)}%
                          </span>
                          <span
                            role="cell"
                            className="text-right tabular-nums"
                            style={{ color: pal.sub }}
                          >
                            {d.close}
                          </span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
