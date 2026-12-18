"use client";

/**
 * Virtualized Table, from ReactFrame (https://reactframe.com).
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

export interface VirtualColumn<T> {
  key: keyof T & string;
  label: string;
  /** CSS grid track, e.g. "1.6fr" or "96px". */
  width: string;
  align?: "left" | "right";
  sortable?: boolean;
  /** Hidden below the small breakpoint. */
  hideOnMobile?: boolean;
  render?: (row: T) => React.ReactNode;
}

export interface VirtualUser {
  id: number;
  name: string;
  email: string;
  country: string;
  plan: "Free" | "Pro" | "Team" | "Enterprise";
  mrr: number;
  signedUp: string;
  status: "Active" | "Trial" | "Churned";
}

export interface VirtualizedTableProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: TableTheme;
  title?: string;
  /** How many sample rows to generate when no rows are passed. */
  rowCount?: number;
  rows?: VirtualUser[];
  /** Height of the scroll area, in px. */
  height?: number;
  rowHeight?: number;
  /** Extra rows rendered above and below the visible window. */
  overscan?: number;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 38%, transparent)",
    head: "var(--surface-1)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 3%, transparent)",
    stripe: "color-mix(in srgb, var(--foreground) 1.2%, transparent)",
    input: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    accent: "var(--primary)",
    good: "var(--brand-3)",
    warn: "var(--primary)",
    bad: "var(--destructive)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    head: "var(--background)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)",
    stripe: "color-mix(in srgb, var(--foreground) 1.2%, transparent)",
    input: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    accent: "var(--primary)",
    good: "var(--brand-3)",
    warn: "var(--primary)",
    bad: "var(--destructive)",
  },
};

const FIRST = [
  "Ava",
  "Noah",
  "Mira",
  "Leo",
  "Zeynep",
  "Kai",
  "Ines",
  "Theo",
  "Priya",
  "Omar",
  "Sofia",
  "Jonah",
  "Ayla",
  "Luca",
  "Nina",
  "Ezra",
  "Hana",
  "Mateo",
  "Elif",
  "Finn",
  "Yara",
  "Arjun",
  "Clara",
  "Ren",
];
const LAST = [
  "Castell",
  "Reyes",
  "Demir",
  "Lindqvist",
  "Nair",
  "Okafor",
  "Moreau",
  "Tanaka",
  "Kowalski",
  "Haddad",
  "Silva",
  "Novak",
  "Fischer",
  "Rossi",
  "Yilmaz",
  "Park",
  "Costa",
  "Dubois",
  "Berg",
  "Ahmed",
];
const COUNTRIES = [
  "Türkiye",
  "Germany",
  "United States",
  "Brazil",
  "Japan",
  "India",
  "France",
  "Sweden",
  "Nigeria",
  "Canada",
  "Spain",
  "Australia",
];
const PLANS: VirtualUser["plan"][] = [
  "Free",
  "Free",
  "Pro",
  "Pro",
  "Pro",
  "Team",
  "Team",
  "Enterprise",
];
const PRICE: Record<VirtualUser["plan"], number> = {
  Free: 0,
  Pro: 19,
  Team: 79,
  Enterprise: 499,
};
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Sample rows from the index alone, so they're identical on server and client. */
function makeRows(n: number): VirtualUser[] {
  const out: VirtualUser[] = new Array(n);
  let s = 12345;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const first = FIRST[Math.floor(rnd() * FIRST.length)];
    const last = LAST[Math.floor(rnd() * LAST.length)];
    const plan = PLANS[Math.floor(rnd() * PLANS.length)];
    const seats =
      plan === "Team"
        ? 2 + Math.floor(rnd() * 12)
        : plan === "Enterprise"
          ? 1 + Math.floor(rnd() * 6)
          : 1;
    const r = rnd();
    const status: VirtualUser["status"] =
      r < 0.08 ? "Churned" : r < 0.2 ? "Trial" : "Active";
    const day = 1 + Math.floor(rnd() * 28);
    const month = Math.floor(rnd() * 12);
    const year = 2022 + Math.floor(rnd() * 4);
    out[i] = {
      id: 100000 + i,
      name: `${first} ${last}`,
      email: `${first}.${last}${i % 97}@mail.com`.toLowerCase(),
      country: COUNTRIES[Math.floor(rnd() * COUNTRIES.length)],
      plan,
      mrr: status === "Churned" || status === "Trial" ? 0 : PRICE[plan] * seats,
      signedUp: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      status,
    };
  }
  return out;
}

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

type SortKey = keyof VirtualUser;

export function VirtualizedTable({
  theme: themeProp,
  title = "Customers",
  rowCount = 10000,
  rows: givenRows,
  height = 440,
  rowHeight = 44,
  overscan = 8,
  className,
  style,
  ...props
}: VirtualizedTableProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const rootRef = React.useRef<HTMLDivElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(rootRef);
  const mobile = width > 0 && width < 640;
  const all = React.useMemo(
    () => givenRows ?? makeRows(rowCount),
    [givenRows, rowCount],
  );
  const [query, setQuery] = React.useState("");
  const deferredQuery = React.useDeferredValue(query);
  const [sort, setSort] = React.useState<{ key: SortKey; dir: 1 | -1 }>({
    key: "id",
    dir: 1,
  });
  const [scrollTop, setScrollTop] = React.useState(0);

  const STATUS: Record<VirtualUser["status"], string> = {
    Active: pal.good,
    Trial: pal.warn,
    Churned: pal.bad,
  };
  const columns: VirtualColumn<VirtualUser>[] = [
    {
      key: "id",
      label: "ID",
      width: "84px",
      sortable: true,
      hideOnMobile: true,
      render: (r) => (
        <span className="font-mono text-[11.5px]" style={{ color: pal.faint }}>
          #{r.id}
        </span>
      ),
    },
    {
      key: "name",
      label: "Customer",
      width: "minmax(0,1.7fr)",
      sortable: true,
      render: (r) => (
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid size-6 shrink-0 place-items-center rounded-full text-[9.5px] font-semibold"
            style={{ background: pal.chip }}
          >
            {r.name
              .split(" ")
              .map((w) => w[0])
              .join("")}
          </span>
          <span className="min-w-0">
            <span className="block truncate leading-tight font-medium">
              {r.name}
            </span>
            <span
              className="block truncate text-[11px] leading-tight"
              style={{ color: pal.sub }}
            >
              {r.email}
            </span>
          </span>
        </span>
      ),
    },
    {
      key: "country",
      label: "Country",
      width: "minmax(0,1fr)",
      sortable: true,
      hideOnMobile: true,
      render: (r) => (
        <span className="truncate" style={{ color: pal.sub }}>
          {r.country}
        </span>
      ),
    },
    {
      key: "plan",
      label: "Plan",
      width: "96px",
      sortable: true,
      hideOnMobile: true,
      render: (r) => (
        <span
          className="rounded-md px-1.5 py-0.5 text-[11.5px]"
          style={{ background: pal.chip }}
        >
          {r.plan}
        </span>
      ),
    },
    {
      key: "mrr",
      label: "MRR",
      width: "84px",
      align: "right",
      sortable: true,
      render: (r) => (
        <span
          className="font-medium tabular-nums"
          style={{ color: r.mrr ? pal.text : pal.faint }}
        >
          {r.mrr ? `$${r.mrr.toLocaleString("en-US")}` : "–"}
        </span>
      ),
    },
    {
      key: "signedUp",
      label: "Signed up",
      width: "104px",
      align: "right",
      sortable: true,
      hideOnMobile: true,
      render: (r) => {
        const [y, m, d] = r.signedUp.split("-");
        return (
          <span
            className="tabular-nums"
            style={{ color: pal.sub }}
          >{`${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`}</span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      width: "92px",
      sortable: true,
      render: (r) => (
        <span
          className="inline-flex items-center gap-1.5 text-[12px]"
          style={{ color: STATUS[r.status] }}
        >
          <span
            className="size-1.5 rounded-full"
            style={{ background: STATUS[r.status] }}
          />
          {r.status}
        </span>
      ),
    },
  ];
  const shown = columns.filter((c) => !(mobile && c.hideOnMobile));
  const template = shown.map((c) => c.width).join(" ");

  // Filter + sort the whole set; only the rows in view get rendered below.
  const view = React.useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const filtered = q
      ? all.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.email.includes(q) ||
            r.country.toLowerCase().includes(q) ||
            String(r.id).includes(q),
        )
      : all.slice();
    filtered.sort((a, b) => {
      const va = a[sort.key];
      const vb = b[sort.key];
      return (
        (typeof va === "number"
          ? va - (vb as number)
          : String(va).localeCompare(String(vb))) * sort.dir
      );
    });
    return { rows: filtered };
  }, [all, deferredQuery, sort]);

  const total = view.rows.length;
  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.min(
    total,
    Math.ceil((scrollTop + height) / rowHeight) + overscan,
  );
  const slice = view.rows.slice(first, last);
  const visibleFrom = Math.min(total, Math.floor(scrollTop / rowHeight) + 1);
  const visibleTo = Math.min(
    total,
    Math.floor((scrollTop + height - 36) / rowHeight),
  );

  const ticking = React.useRef(false);
  const onScroll = () => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      setScrollTop(scrollRef.current?.scrollTop ?? 0);
    });
  };
  const resetScroll = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setScrollTop(0);
  };

  return (
    <div
      ref={rootRef}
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
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div>
          <p className="text-[15px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          <p
            className="mt-1 text-[12.5px] tabular-nums"
            style={{ color: pal.sub }}
          >
            {all.length.toLocaleString("en-US")} rows, only the ones on screen
            are rendered
          </p>
        </div>
        <label
          className="flex w-full items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] sm:w-64"
          style={{ background: pal.input }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            style={{ color: pal.faint }}
          >
            <circle
              cx="6"
              cy="6"
              r="4.2"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M9.2 9.2L12 12"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetScroll();
            }}
            placeholder="Search name, email, country…"
            aria-label="Search customers"
            className="min-w-0 flex-1 bg-transparent outline-none"
            style={{ color: pal.text }}
          />
        </label>
      </div>

      <div
        role="table"
        aria-label={title}
        aria-rowcount={total + 1}
        className="border-t"
        style={{ borderColor: pal.border }}
      >
        <div role="rowgroup">
          <div
            role="row"
            aria-rowindex={1}
            className="grid items-center gap-3 border-b px-5 sm:px-6"
            style={{
              gridTemplateColumns: template,
              height: 36,
              borderColor: pal.border,
              background: pal.head,
            }}
          >
            {shown.map((c) => (
              <div
                key={c.key}
                role="columnheader"
                aria-sort={
                  sort.key === c.key
                    ? sort.dir === 1
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className={c.align === "right" ? "text-right" : "text-left"}
              >
                {c.sortable ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSort((s) =>
                        s.key === c.key
                          ? { key: c.key, dir: s.dir === 1 ? -1 : 1 }
                          : { key: c.key, dir: c.key === "mrr" ? -1 : 1 },
                      );
                      resetScroll();
                    }}
                    className="cursor-pointer text-[11px] font-medium tracking-[0.04em] uppercase"
                    style={{ color: sort.key === c.key ? pal.text : pal.faint }}
                  >
                    {c.label}{" "}
                    {sort.key === c.key ? (sort.dir === 1 ? "↑" : "↓") : ""}
                  </button>
                ) : (
                  <span
                    className="text-[11px] font-medium tracking-[0.04em] uppercase"
                    style={{ color: pal.faint }}
                  >
                    {c.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
        <div
          ref={scrollRef}
          role="rowgroup"
          tabIndex={0}
          aria-label="Rows, scrollable"
          onScroll={onScroll}
          className="relative overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset"
          style={{ height: height - 36 }}
        >
          {/* A spacer as tall as every row together gives the scrollbar its real size. */}
          <div style={{ height: total * rowHeight, position: "relative" }}>
            {slice.map((r, k) => {
              const i = first + k;
              return (
                <div
                  key={r.id}
                  role="row"
                  aria-rowindex={i + 2}
                  className="absolute inset-x-0 grid items-center gap-3 border-b px-5 text-[13px] sm:px-6"
                  style={{
                    gridTemplateColumns: template,
                    height: rowHeight,
                    transform: `translateY(${i * rowHeight}px)`,
                    borderColor: pal.border,
                    background: i % 2 ? pal.stripe : undefined,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = pal.hover)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = i % 2 ? pal.stripe : "")
                  }
                >
                  {shown.map((c) => (
                    <div
                      key={c.key}
                      role="cell"
                      className={cn(
                        "min-w-0 truncate",
                        c.align === "right" && "text-right",
                      )}
                    >
                      {c.render ? c.render(r) : String(r[c.key])}
                    </div>
                  ))}
                </div>
              );
            })}
            {total === 0 && (
              <p
                className="absolute inset-x-0 top-10 text-center text-[13px]"
                style={{ color: pal.sub }}
              >
                No customers match “{deferredQuery}”.
              </p>
            )}
          </div>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-2.5 text-[11.5px] tabular-nums sm:px-6"
        style={{ borderColor: pal.border, color: pal.sub }}
      >
        <span>
          {total ? (
            <>
              Showing{" "}
              <b style={{ color: pal.text }}>
                {visibleFrom.toLocaleString("en-US")}–
                {visibleTo.toLocaleString("en-US")}
              </b>{" "}
              of {total.toLocaleString("en-US")}
              {total !== all.length &&
                ` (filtered from ${all.length.toLocaleString("en-US")})`}
            </>
          ) : (
            "No results"
          )}
        </span>
        <span>
          <span style={{ color: pal.accent }}>{slice.length}</span> rows in the
          DOM
        </span>
      </div>
    </div>
  );
}
