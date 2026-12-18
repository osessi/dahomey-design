/*
 * The pure core of the Dahomey compliance family: frameworks, controls and their measures, the
 * statement of applicability, and the public trust centre. No React here: every rule the
 * components show (progress, state, what a statement still lacks, the CSV export) is computed
 * and tested in this file.
 *
 * The data model follows probo (github.com/getprobo/probo, MIT, © 2025 Probo Inc): a framework
 * holds controls, a control is covered by measures, and a statement of applicability says for
 * each control whether it applies, why, and how mature it is.
 */

/* ------------------------------------------------------------- controls */

/** How far a measure has gone. « not-applicable » measures leave the count. */
export type MeasureState = "not-started" | "in-progress" | "implemented" | "not-applicable";

export type Measure = {
  id: string;
  name: string;
  state: MeasureState;
  /** Who carries it. */
  owner?: string;
  /** How many pieces of evidence are attached. */
  evidence?: number;
};

/** The maturity scale of the statement of applicability (CMMI levels, « none » first). */
export const MATURITY_LEVELS = ["none", "initial", "managed", "defined", "quantitative", "optimizing"] as const;
export type MaturityLevel = (typeof MATURITY_LEVELS)[number];

export type Control = {
  id: string;
  /** The reference in its framework: « A.5.1 », « CC6.1 ». */
  ref: string;
  title: string;
  description?: string;
  /** The chapter it belongs to: « Mesures organisationnelles ». */
  section?: string;
  measures: Measure[];
};

export type Framework = {
  id: string;
  name: string;
  /** « 2022 », « Type II ». */
  version?: string;
  controls: Control[];
};

/** The state of a control, read from its measures. */
export type ControlState = "no-measure" | "not-started" | "in-progress" | "implemented";

export type ControlProgress = { done: number; total: number; ratio: number; state: ControlState };

/** How far a control has gone: implemented measures over the measures that apply. */
export function controlProgress(control: Pick<Control, "measures">): ControlProgress {
  const counted = control.measures.filter((m) => m.state !== "not-applicable");
  const total = counted.length;
  const done = counted.filter((m) => m.state === "implemented").length;
  const started = counted.some((m) => m.state !== "not-started");
  const state: ControlState = total === 0 ? "no-measure" : done === total ? "implemented" : started ? "in-progress" : "not-started";
  return { done, total, ratio: total === 0 ? 0 : done / total, state };
}

export type FrameworkSummary = Record<ControlState, number> & { controls: number; measures: number; implementedMeasures: number; ratio: number };

/** The counts of a framework: controls by state, and measures overall. */
export function frameworkSummary(framework: Pick<Framework, "controls">): FrameworkSummary {
  const out: FrameworkSummary = { "no-measure": 0, "not-started": 0, "in-progress": 0, implemented: 0, controls: framework.controls.length, measures: 0, implementedMeasures: 0, ratio: 0 };
  for (const c of framework.controls) {
    const p = controlProgress(c);
    out[p.state] += 1;
    out.measures += p.total;
    out.implementedMeasures += p.done;
  }
  out.ratio = out.measures === 0 ? 0 : out.implementedMeasures / out.measures;
  return out;
}

/** Folds case and accents so « securite » finds « Sécurité ». */
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export type ControlFilter = { query?: string; state?: ControlState | "all" };

/** The controls that match a search (reference, title, description or a measure's name) and a state. */
export function filterControls(controls: Control[], { query = "", state = "all" }: ControlFilter): Control[] {
  const q = fold(query.trim());
  return controls.filter((c) => {
    if (state !== "all" && controlProgress(c).state !== state) return false;
    if (!q) return true;
    return [c.ref, c.title, c.description ?? "", ...c.measures.map((m) => m.name)].some((t) => fold(t).includes(q));
  });
}

/** Groups items by their section, keeping the order in which sections first appear. */
export function groupBySection<T extends { section?: string }>(items: T[], fallback = ""): { section: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = item.section ?? fallback;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups].map(([section, list]) => ({ section, items: list }));
}

/* ------------------------------------------------- statement of applicability */

/** Why a control is kept: the four reasons ISO/IEC 27001 asks a statement to give. */
export const SOA_REASONS = ["regulatory", "contractual", "best-practice", "risk"] as const;
export type SoaReason = (typeof SOA_REASONS)[number];

export type SoaEntry = {
  id: string;
  ref: string;
  title: string;
  section?: string;
  /** Applies (true), excluded (false), or not decided yet (null). */
  applicable: boolean | null;
  /** Why it is excluded, or how it applies. Required when excluded. */
  justification?: string;
  reasons: SoaReason[];
  maturity: MaturityLevel;
};

/** What an entry still lacks before the statement can be published. */
export type SoaIssue = "undecided" | "missing-justification" | "missing-reason";

export function soaIssues(entry: SoaEntry): SoaIssue[] {
  if (entry.applicable === null) return ["undecided"];
  if (entry.applicable === false) return entry.justification?.trim() ? [] : ["missing-justification"];
  return entry.reasons.length === 0 ? ["missing-reason"] : [];
}

export type SoaSummary = { total: number; applicable: number; excluded: number; undecided: number; issues: number; implemented: number; ready: boolean };

/** The counts of a statement. `implemented` counts applicable controls at « managed » or above. */
export function soaSummary(entries: SoaEntry[]): SoaSummary {
  let applicable = 0;
  let excluded = 0;
  let undecided = 0;
  let issues = 0;
  let implemented = 0;
  for (const e of entries) {
    if (e.applicable === true) applicable += 1;
    else if (e.applicable === false) excluded += 1;
    else undecided += 1;
    if (soaIssues(e).length) issues += 1;
    if (e.applicable === true && MATURITY_LEVELS.indexOf(e.maturity) >= MATURITY_LEVELS.indexOf("managed")) implemented += 1;
  }
  return { total: entries.length, applicable, excluded, undecided, issues, implemented, ready: entries.length > 0 && issues === 0 };
}

/** Changes one entry; excluding a control clears its reasons (they only explain why it applies). */
export function updateSoaEntry(entries: SoaEntry[], id: string, patch: Partial<Omit<SoaEntry, "id">>): SoaEntry[] {
  return entries.map((e) => {
    if (e.id !== id) return e;
    const next = { ...e, ...patch };
    if (patch.applicable === false) next.reasons = [];
    return next;
  });
}

export function toggleReason(reasons: SoaReason[], reason: SoaReason): SoaReason[] {
  return reasons.includes(reason) ? reasons.filter((r) => r !== reason) : SOA_REASONS.filter((r) => r === reason || reasons.includes(r));
}

/**
 * One CSV cell. Text that a spreadsheet would run as a formula (=, +, -, @, tab, carriage return
 * at the start) is prefixed with an apostrophe; quotes are doubled.
 */
export function csvCell(value: string | number | boolean | null | undefined): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export type SoaCsvLabels = { columns: [string, string, string, string, string, string, string]; yes: string; no: string; undecided: string; reasons: Record<SoaReason, string>; maturity: Record<MaturityLevel, string> };

/** The statement as CSV (semicolon-separated, as spreadsheets in French expect), with a BOM for Excel. */
export function soaToCsv(entries: SoaEntry[], labels: SoaCsvLabels): string {
  const rows = [labels.columns.map(csvCell).join(";")];
  for (const e of entries) {
    rows.push(
      [
        e.ref,
        e.title,
        e.section ?? "",
        e.applicable === null ? labels.undecided : e.applicable ? labels.yes : labels.no,
        e.reasons.map((r) => labels.reasons[r]).join(", "),
        labels.maturity[e.maturity],
        e.justification ?? "",
      ]
        .map(csvCell)
        .join(";"),
    );
  }
  return `﻿${rows.join("\r\n")}\r\n`;
}

/* ---------------------------------------------------------- trust centre */

export type TrustFramework = {
  id: string;
  name: string;
  /** Certified, in progress, or self-assessed. */
  status: "certified" | "in-progress" | "self-assessed";
  /** « Certificat valable jusqu'en mars 2028 ». */
  detail?: string;
};

export type TrustCommitment = { id: string; category: string; title: string; text: string };

/** Who may read a document: anyone, on request, or after signing an NDA. */
export type DocumentAccess = "public" | "request" | "nda";

export type TrustDocument = { id: string; title: string; category: string; access: DocumentAccess; updated: string; href?: string; pages?: number };

export type Subprocessor = { id: string; name: string; purpose: string; location: string; category?: string };

export type TrustUpdate = { id: string; date: string; title: string; text: string; tag?: string };

/** Strict enough for a form field; the receiving service has the final word. */
export function isEmail(s: string): boolean {
  return s.length <= 254 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/.test(s.trim());
}

/** Keeps a URL only if it is http(s) or a path on the same site: no javascript:, data: or other schemes. */
export function safeHref(href: string | undefined): string | undefined {
  if (!href) return undefined;
  const h = href.trim();
  if (h.startsWith("/") && !h.startsWith("//")) return h;
  try {
    const u = new URL(h);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Subprocessors filtered by a search on name, purpose, location and category. */
export function filterSubprocessors(list: Subprocessor[], query: string): Subprocessor[] {
  const q = fold(query.trim());
  if (!q) return list;
  return list.filter((s) => [s.name, s.purpose, s.location, s.category ?? ""].some((t) => fold(t).includes(q)));
}
