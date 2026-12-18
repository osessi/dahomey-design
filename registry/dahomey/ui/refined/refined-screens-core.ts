/*
 * Pure helpers for the app screens and effects of the showcase family: search and CSV export,
 * e-invoice arithmetic and checks, document and payment states, timeline grouping, review queue,
 * bounce physics, slow zooms. No React, no DOM: every rule is tested on its own.
 */

export type Locale = "fr" | "en";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const DAY = 86_400_000;

/* ---------------------------------------------------------------- search */

/** Lower case, accents and extra spaces removed: « Élodie  Hounkpè » → « elodie hounkpe ». */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * The entries whose fields contain every word of the query (accents and case ignored), and that
 * match every filter (`{ region: "Littoral" }`; an empty value lets everything through).
 */
export function searchEntries<T extends Record<string, unknown>>(
  entries: T[],
  query: string,
  fields: (keyof T)[],
  filters: Partial<Record<keyof T, string>> = {},
): T[] {
  const words = normalize(query).split(" ").filter(Boolean);
  return entries.filter((entry) => {
    for (const [key, wanted] of Object.entries(filters) as [keyof T, string | undefined][]) {
      if (!wanted) continue;
      const value = entry[key];
      const values = Array.isArray(value) ? value.map(String) : [String(value ?? "")];
      if (!values.includes(wanted)) return false;
    }
    if (!words.length) return true;
    const hay = normalize(fields.map((f) => (Array.isArray(entry[f]) ? (entry[f] as unknown[]).join(" ") : String(entry[f] ?? ""))).join(" "));
    return words.every((w) => hay.includes(w));
  });
}

/**
 * Where the words of a query sit in a text, accents ignored, as [start, end) ranges merged and
 * sorted, to highlight them. Works on the original text (normalising keeps one char per char
 * for the Latin letters a directory holds).
 */
export function matchRanges(text: string, query: string): [number, number][] {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const flat = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (flat.length !== text.length) return [];
  const ranges: [number, number][] = [];
  for (const w of words) {
    let i = flat.indexOf(w);
    while (i >= 0) {
      ranges.push([i, i + w.length]);
      i = flat.indexOf(w, i + w.length);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  return merged;
}

/**
 * Rows as CSV (RFC 4180): fields with the separator, quotes or line breaks are quoted. A text cell
 * that starts like a formula (= + - @, tab, return) is neutralised against CSV injection: a single
 * quote goes in front and the cell is always quoted, so a spreadsheet shows it as text and never
 * runs it. Real numbers (typed as numbers) stay numbers, negative ones included.
 */
export function toCsv(rows: (string | number | null | undefined)[][], separator = ","): string {
  const cell = (v: string | number | null | undefined) => {
    if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
    const s = v === null || v === undefined ? "" : v;
    if (/^[=+\-@\t\r]/.test(s)) return `"'${s.replace(/"/g, '""')}"`;
    return /["\n\r]/.test(s) || s.includes(separator) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((r) => r.map(cell).join(separator)).join("\r\n");
}

/** How many entries carry each value of a field, in first-seen order. */
export function facetCounts<T extends Record<string, unknown>>(entries: T[], field: keyof T): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const e of entries) {
    const v = e[field];
    for (const x of Array.isArray(v) ? v : [v]) if (x !== undefined && x !== null && x !== "") counts.set(String(x), (counts.get(String(x)) ?? 0) + 1);
  }
  return [...counts].map(([value, count]) => ({ value, count }));
}

/* ----------------------------------------------------------------- money */

/** Money in integer minor units, written for the locale. */
export function money(minor: number, currency = "EUR", locale: Locale | string = "fr"): string {
  const tag = locale === "fr" ? "fr-FR" : locale === "en" ? "en-GB" : locale;
  return new Intl.NumberFormat(tag, { style: "currency", currency, minimumFractionDigits: minor % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(minor / 100);
}

/** Money always with its cents, for documents: 1 450,00 €. */
export function moneyExact(minor: number, currency = "EUR", locale: Locale | string = "fr"): string {
  const tag = locale === "fr" ? "fr-FR" : locale === "en" ? "en-GB" : locale;
  return new Intl.NumberFormat(tag, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(minor / 100);
}

/* ------------------------------------------------------------ unit price */

/**
 * A unit price for a period: what one unit costs, the total for `quantity` units, and what the
 * yearly price saves against twelve months (null when it saves nothing).
 */
export function unitPricing(prices: { monthly: number; annual: number }, cadence: "monthly" | "annual", quantity: number) {
  const q = Math.max(0, Math.round(quantity));
  const unit = cadence === "monthly" ? prices.monthly : prices.annual;
  const saving = prices.monthly * 12 - prices.annual;
  return {
    unit,
    total: unit * q,
    savingPerUnit: saving > 0 ? saving : null,
    savingTotal: saving > 0 ? saving * q : null,
    savingRatio: saving > 0 ? saving / (prices.monthly * 12) : 0,
  };
}

/* -------------------------------------------------------------- e-invoice */

export type EInvoiceLine = { label: string; quantity: number; unit: number; /** Percent: 20, 10, 5.5, 0. */ vat: number; code?: string };
export type EInvoiceParty = { name: string; address: string; siren?: string; vatId?: string; email?: string };
export type EInvoice = {
  number: string;
  issuedAt: string;
  dueAt: string;
  currency?: string;
  seller: EInvoiceParty;
  buyer: EInvoiceParty;
  lines: EInvoiceLine[];
  iban?: string;
  /** The totals declared in the file, checked against the lines when given. */
  declared?: { net: number; vat: number; gross: number };
  note?: string;
  profile?: string;
};

/** One line's amount before VAT, rounded to the minor unit. */
export const lineNet = (l: EInvoiceLine) => Math.round(l.quantity * l.unit);

/** The VAT per rate: base and tax for each rate used, lowest rate first. */
export function vatBreakdown(lines: EInvoiceLine[]): { rate: number; base: number; tax: number }[] {
  const byRate = new Map<number, number>();
  for (const l of lines) byRate.set(l.vat, (byRate.get(l.vat) ?? 0) + lineNet(l));
  return [...byRate]
    .sort((a, b) => a[0] - b[0])
    .map(([rate, base]) => ({ rate, base, tax: Math.round((base * rate) / 100) }));
}

/** Net, VAT and gross totals, computed rate by rate as the standard asks. */
export function invoiceTotals(lines: EInvoiceLine[]): { net: number; vat: number; gross: number } {
  const rows = vatBreakdown(lines);
  const net = rows.reduce((s, r) => s + r.base, 0);
  const vat = rows.reduce((s, r) => s + r.tax, 0);
  return { net, vat, gross: net + vat };
}

/** The Luhn checksum, used by French company numbers (SIREN). */
export function luhn(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/** A SIREN: nine digits that pass Luhn. */
export const sirenValid = (siren: string) => /^\d{9}$/.test(siren.replace(/\s/g, "")) && luhn(siren.replace(/\s/g, ""));

/** A French VAT number: FR, a two-digit key, the SIREN; the key is (12 + 3 × (SIREN mod 97)) mod 97. */
export function frVatValid(vatId: string): boolean {
  const m = /^FR(\d{2})(\d{9})$/.exec(vatId.replace(/\s/g, "").toUpperCase());
  if (!m) return false;
  const key = (12 + 3 * (Number(m[2]) % 97)) % 97;
  return Number(m[1]) === key;
}

/** An IBAN that passes its mod-97 check. */
export function ibanValid(iban: string): boolean {
  const s = iban.replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  let rest = 0;
  for (const ch of moved) {
    const n = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of n) rest = (rest * 10 + Number(d)) % 97;
  }
  return rest === 1;
}

/** An IBAN with only its country, key and last four shown: FR76 •••• •••• 0189. */
export function maskIban(iban: string): string {
  const s = iban.replace(/\s/g, "");
  return `${s.slice(0, 4)} •••• •••• ${s.slice(-4)}`;
}

export type EInvoiceCheck = { id: string; ok: boolean; label: string; detail?: string };

const CHECK_TEXT = {
  fr: {
    lines: "Au moins une ligne facturée",
    totals: "Les totaux déclarés suivent les lignes",
    totalsOff: (d: string) => `Écart de ${d} sur le total TTC`,
    dates: "L'échéance suit la date d'émission",
    siren: "SIREN du vendeur valide",
    vatSeller: "Numéro de TVA du vendeur cohérent",
    vatBuyer: "Numéro de TVA de l'acheteur cohérent",
    iban: "IBAN de paiement valide",
  },
  en: {
    lines: "At least one invoiced line",
    totals: "Declared totals match the lines",
    totalsOff: (d: string) => `Gross total off by ${d}`,
    dates: "Due date comes after the issue date",
    siren: "Seller's SIREN is valid",
    vatSeller: "Seller's VAT number is consistent",
    vatBuyer: "Buyer's VAT number is consistent",
    iban: "Payment IBAN is valid",
  },
};

/** The checks a reader runs on an e-invoice before booking it, in order. */
export function einvoiceChecks(inv: EInvoice, locale: Locale = "fr"): EInvoiceCheck[] {
  const t = CHECK_TEXT[locale];
  const totals = invoiceTotals(inv.lines);
  const out: EInvoiceCheck[] = [{ id: "lines", ok: inv.lines.length > 0, label: t.lines }];
  if (inv.declared) {
    const gap = inv.declared.gross - totals.gross;
    const ok = inv.declared.net === totals.net && inv.declared.vat === totals.vat && gap === 0;
    out.push({ id: "totals", ok, label: t.totals, detail: ok ? undefined : t.totalsOff(moneyExact(Math.abs(gap), inv.currency ?? "EUR", locale)) });
  }
  out.push({ id: "dates", ok: new Date(inv.dueAt).getTime() >= new Date(inv.issuedAt).getTime(), label: t.dates });
  if (inv.seller.siren) out.push({ id: "siren", ok: sirenValid(inv.seller.siren), label: t.siren });
  if (inv.seller.vatId) out.push({ id: "vat-seller", ok: frVatValid(inv.seller.vatId) && (!inv.seller.siren || inv.seller.vatId.replace(/\s/g, "").endsWith(inv.seller.siren.replace(/\s/g, ""))), label: t.vatSeller });
  if (inv.buyer.vatId) out.push({ id: "vat-buyer", ok: frVatValid(inv.buyer.vatId), label: t.vatBuyer });
  if (inv.iban) out.push({ id: "iban", ok: ibanValid(inv.iban), label: t.iban });
  return out;
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ymd = (iso: string) => iso.slice(0, 10).replace(/-/g, "");
const amount = (minor: number) => (minor / 100).toFixed(2);

/**
 * A readable extract of the invoice's structured data, laid out like the cross-industry invoice
 * (CII) XML a Factur-X PDF carries. It is a preview for people, not a file to file with a tax
 * platform: real files come from your invoicing software.
 */
export function toCiiXml(inv: EInvoice): string {
  const totals = invoiceTotals(inv.lines);
  const cur = inv.currency ?? "EUR";
  const party = (tag: string, p: EInvoiceParty) =>
    [
      `    <ram:${tag}>`,
      `      <ram:Name>${xml(p.name)}</ram:Name>`,
      p.siren ? `      <ram:SpecifiedLegalOrganization><ram:ID schemeID="0002">${xml(p.siren)}</ram:ID></ram:SpecifiedLegalOrganization>` : "",
      `      <ram:PostalTradeAddress><ram:LineOne>${xml(p.address)}</ram:LineOne></ram:PostalTradeAddress>`,
      p.vatId ? `      <ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">${xml(p.vatId)}</ram:ID></ram:SpecifiedTaxRegistration>` : "",
      `    </ram:${tag}>`,
    ]
      .filter(Boolean)
      .join("\n");
  const lines = inv.lines
    .map((l, i) =>
      [
        `  <ram:IncludedSupplyChainTradeLineItem>`,
        `    <ram:AssociatedDocumentLineDocument><ram:LineID>${i + 1}</ram:LineID></ram:AssociatedDocumentLineDocument>`,
        `    <ram:SpecifiedTradeProduct><ram:Name>${xml(l.label)}</ram:Name></ram:SpecifiedTradeProduct>`,
        `    <ram:BilledQuantity unitCode="C62">${l.quantity}</ram:BilledQuantity>`,
        `    <ram:NetPriceProductTradePrice><ram:ChargeAmount>${amount(l.unit)}</ram:ChargeAmount></ram:NetPriceProductTradePrice>`,
        `    <ram:ApplicableTradeTax><ram:CategoryCode>${l.vat > 0 ? "S" : "Z"}</ram:CategoryCode><ram:RateApplicablePercent>${l.vat}</ram:RateApplicablePercent></ram:ApplicableTradeTax>`,
        `    <ram:LineTotalAmount>${amount(lineNet(l))}</ram:LineTotalAmount>`,
        `  </ram:IncludedSupplyChainTradeLineItem>`,
      ].join("\n"),
    )
    .join("\n");
  return [
    `<rsm:CrossIndustryInvoice>`,
    `  <rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>${xml(inv.profile ?? "urn:cen.eu:en16931:2017")}</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext>`,
    `  <rsm:ExchangedDocument>`,
    `    <ram:ID>${xml(inv.number)}</ram:ID>`,
    `    <ram:TypeCode>380</ram:TypeCode>`,
    `    <ram:IssueDateTime><udt:DateTimeString format="102">${ymd(inv.issuedAt)}</udt:DateTimeString></ram:IssueDateTime>`,
    `  </rsm:ExchangedDocument>`,
    lines,
    `  <ram:ApplicableHeaderTradeAgreement>`,
    party("SellerTradeParty", inv.seller),
    party("BuyerTradeParty", inv.buyer),
    `  </ram:ApplicableHeaderTradeAgreement>`,
    `  <ram:ApplicableHeaderTradeSettlement>`,
    `    <ram:InvoiceCurrencyCode>${cur}</ram:InvoiceCurrencyCode>`,
    ...vatBreakdown(inv.lines).map(
      (r) => `    <ram:ApplicableTradeTax><ram:CalculatedAmount>${amount(r.tax)}</ram:CalculatedAmount><ram:BasisAmount>${amount(r.base)}</ram:BasisAmount><ram:RateApplicablePercent>${r.rate}</ram:RateApplicablePercent></ram:ApplicableTradeTax>`,
    ),
    `    <ram:SpecifiedTradePaymentTerms><ram:DueDateDateTime><udt:DateTimeString format="102">${ymd(inv.dueAt)}</udt:DateTimeString></ram:DueDateDateTime></ram:SpecifiedTradePaymentTerms>`,
    `    <ram:SpecifiedTradeSettlementHeaderMonetarySummation>`,
    `      <ram:TaxBasisTotalAmount>${amount(totals.net)}</ram:TaxBasisTotalAmount>`,
    `      <ram:TaxTotalAmount currencyID="${cur}">${amount(totals.vat)}</ram:TaxTotalAmount>`,
    `      <ram:GrandTotalAmount>${amount(totals.gross)}</ram:GrandTotalAmount>`,
    `      <ram:DuePayableAmount>${amount(totals.gross)}</ram:DuePayableAmount>`,
    `    </ram:SpecifiedTradeSettlementHeaderMonetarySummation>`,
    `  </ram:ApplicableHeaderTradeSettlement>`,
    `</rsm:CrossIndustryInvoice>`,
  ].join("\n");
}

/* ------------------------------------------------------------- documents */

export type DocumentState = "valid" | "soon" | "expired" | "missing" | "permanent";

/**
 * Where a registered document stands: missing (never filed), expired, soon (expires within
 * `warnDays`), valid, or permanent (no expiry). Days left count whole days, a started day counts.
 */
export function documentState(doc: { filedAt?: string | null; expiresAt?: string | null }, now: Date | number, warnDays = 30): { state: DocumentState; daysLeft: number | null } {
  if (!doc.filedAt) return { state: "missing", daysLeft: null };
  if (!doc.expiresAt) return { state: "permanent", daysLeft: null };
  const daysLeft = Math.ceil((new Date(doc.expiresAt).getTime() - new Date(now).getTime()) / DAY);
  if (daysLeft <= 0) return { state: "expired", daysLeft };
  return { state: daysLeft <= warnDays ? "soon" : "valid", daysLeft };
}

/* --------------------------------------------------------------- payments */

export type RetryAttempt = { at: string; result: "failed" | "pending" | "paid" };

/**
 * A failed payment's dunning state: the attempts made, the next one (if any) and the days left
 * before the service is suspended.
 */
export function dunningState(attempts: RetryAttempt[], suspendAt: string, now: Date | number) {
  const sorted = [...attempts].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  const nowAt = new Date(now).getTime();
  const paid = sorted.some((a) => a.result === "paid");
  const next = sorted.find((a) => a.result === "pending" && new Date(a.at).getTime() >= nowAt) ?? null;
  const daysLeft = Math.max(0, Math.ceil((new Date(suspendAt).getTime() - nowAt) / DAY));
  return { attempts: sorted, paid, next, daysLeft, suspended: !paid && daysLeft === 0, failedCount: sorted.filter((a) => a.result === "failed").length };
}

/* ---------------------------------------------------------------- dates */

const dateTag = (locale: Locale) => (locale === "fr" ? "fr-FR" : "en-GB");

/** A day as a key: 2026-12-18, in local time. */
export function dayKey(at: Date | string | number): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** A day's heading: today, yesterday, or the date written out. */
export function dayLabel(at: Date | string | number, now: Date | number, locale: Locale = "fr"): string {
  const k = dayKey(at);
  const n = new Date(now);
  if (k === dayKey(n)) return locale === "fr" ? "Aujourd'hui" : "Today";
  const y = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1);
  if (k === dayKey(y)) return locale === "fr" ? "Hier" : "Yesterday";
  return new Intl.DateTimeFormat(dateTag(locale), { weekday: "long", day: "numeric", month: "long" }).format(new Date(at));
}

/** Items grouped by day, newest day first and newest item first within a day. */
export function groupByDay<T extends { at: string }>(items: T[]): { key: string; items: T[] }[] {
  const sorted = [...items].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const groups: { key: string; items: T[] }[] = [];
  for (const it of sorted) {
    const key = dayKey(it.at);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(it);
    else groups.push({ key, items: [it] });
  }
  return groups;
}

/** A short date: 18 déc. 2026 / 18 Dec 2026. */
export const shortDate = (at: Date | string | number, locale: Locale = "fr") => new Intl.DateTimeFormat(dateTag(locale), { day: "numeric", month: "short", year: "numeric" }).format(new Date(at));

/** A time of day: 14:05. */
export const clockTime = (at: Date | string | number, locale: Locale = "fr") => new Intl.DateTimeFormat(dateTag(locale), { hour: "2-digit", minute: "2-digit" }).format(new Date(at));

/* ---------------------------------------------------------------- files */

export type FileKind = "image" | "pdf" | "text" | "audio" | "video" | "other";

/** What kind of preview a file gets, from its MIME type or, failing that, its name. */
export function fileKind(file: { name: string; type?: string }): FileKind {
  const type = file.type ?? "";
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (type.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "avif", "svg"].includes(ext)) return "image";
  if (type === "application/pdf" || ext === "pdf") return "pdf";
  if (type.startsWith("audio/") || ["mp3", "wav", "ogg", "m4a"].includes(ext)) return "audio";
  if (type.startsWith("video/") || ["mp4", "webm", "mov"].includes(ext)) return "video";
  if (type.startsWith("text/") || ["txt", "md", "csv", "json", "log"].includes(ext)) return "text";
  return "other";
}

/** A size in bytes, for people: 812 o, 1,4 Mo / 812 B, 1.4 MB. */
export function formatBytes(bytes: number, locale: Locale = "fr"): string {
  const units = locale === "fr" ? ["o", "ko", "Mo", "Go"] : ["B", "kB", "MB", "GB"];
  let v = Math.max(0, bytes);
  let i = 0;
  while (v >= 1000 && i < units.length - 1) {
    v /= 1000;
    i++;
  }
  const n = new Intl.NumberFormat(dateTag(locale), { maximumFractionDigits: i === 0 || v >= 100 ? 0 : 1 }).format(v);
  return `${n} ${units[i]}`;
}

/* ---------------------------------------------------------------- review */

export type ReviewDecision = "keep" | "discard";
export type ReviewState = { index: number; decisions: { id: string; decision: ReviewDecision }[] };

/** The review queue: decide on the current card, or undo the last decision. */
export function reviewReducer(state: ReviewState, action: { type: "decide"; id: string; decision: ReviewDecision } | { type: "undo" } | { type: "reset" }): ReviewState {
  if (action.type === "reset") return { index: 0, decisions: [] };
  if (action.type === "undo") {
    if (!state.decisions.length) return state;
    return { index: state.index - 1, decisions: state.decisions.slice(0, -1) };
  }
  if (state.decisions.some((d) => d.id === action.id)) return state;
  return { index: state.index + 1, decisions: [...state.decisions, { id: action.id, decision: action.decision }] };
}

/* ---------------------------------------------------------------- motion */

/**
 * The keyframes of a ball dropped on a floor: height 1 at the top, 0 on the floor; each bounce
 * keeps `restitution` of its speed (so `restitution²` of its height). Times follow the physics
 * (a fall lasts in proportion to the square root of its height); the ball squashes on each
 * impact. Offsets run 0..1 over one loop, which ends resting on the floor.
 */
export function bounceKeyframes(restitution = 0.6, bounces = 4): { offset: number; y: number; squash: number }[] {
  const e = clamp(restitution, 0.1, 0.9);
  // Durations: first fall 1, then each bounce goes up and down: 2·e^k.
  const segments: { from: number; to: number; dur: number }[] = [{ from: 1, to: 0, dur: 1 }];
  for (let k = 1; k <= bounces; k++) {
    const h = e ** (2 * k);
    segments.push({ from: 0, to: h, dur: e ** k }, { from: h, to: 0, dur: e ** k });
  }
  const rest = 0.35; // a short rest on the floor before the next drop
  const total = segments.reduce((s, x) => s + x.dur, 0) + rest;
  const frames: { offset: number; y: number; squash: number }[] = [];
  let t = 0;
  const round = (n: number) => Math.round(n * 10000) / 10000;
  for (const seg of segments) {
    // Sample each segment on a parabola (y = h·(1 − s²) falling, mirrored rising).
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const s = i / steps;
      const y = seg.from > seg.to ? seg.from * (1 - s * s) : seg.to * (1 - (1 - s) * (1 - s));
      frames.push({ offset: round((t + s * seg.dur) / total), y: round(y), squash: 0 });
    }
    t += seg.dur;
    if (seg.to === 0) frames.push({ offset: round(t / total), y: 0, squash: round(Math.min(1, seg.from ** 0.5)) });
  }
  frames.push({ offset: 1, y: 0, squash: 0 });
  // Offsets must not go back; the impact frame and the next start can share an offset.
  for (let i = 1; i < frames.length; i++) if (frames[i].offset < frames[i - 1].offset) frames[i].offset = frames[i - 1].offset;
  return frames;
}

/**
 * The slow zoom of each slide of a hero, varied so two slides in a row never move the same way:
 * a scale from 1 to `to`, and a drift in percent towards a corner.
 */
export function kenBurns(index: number, to = 1.12): { scale: number; x: number; y: number; origin: string } {
  const moves = [
    { x: -2, y: -1.5, origin: "30% 40%" },
    { x: 2, y: -1, origin: "70% 35%" },
    { x: -1.5, y: 1.5, origin: "40% 65%" },
    { x: 1.5, y: 1, origin: "65% 60%" },
  ];
  const m = moves[((index % moves.length) + moves.length) % moves.length];
  return { scale: to, ...m };
}

/** The number shown while a count runs up from 0 to `value`, eased out, for progress 0..1. */
export function countAt(value: number, progress: number, decimals = 0): number {
  const p = clamp(progress, 0, 1);
  const eased = 1 - (1 - p) ** 3;
  const f = 10 ** decimals;
  return Math.round(value * eased * f) / f;
}

/** A simple id-based hash, stable across runs, for drawing an id's code bars. */
export function hashBits(text: string, count: number): boolean[] {
  let h = 2166136261;
  const out: boolean[] = [];
  for (let i = 0; i < count; i++) {
    h ^= text.charCodeAt(i % Math.max(1, text.length)) + i;
    h = Math.imul(h, 16777619) >>> 0;
    out.push((h & 4) === 4);
  }
  return out;
}

/** A path between two points as a soft S-curve (horizontal tangents), for connectors. */
export function connectorPath(a: { x: number; y: number }, b: { x: number; y: number }, curvature = 0.5): string {
  const r = (n: number) => Math.round(n * 10) / 10;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const c = dx * curvature;
    return `M${r(a.x)} ${r(a.y)}C${r(a.x + c)} ${r(a.y)} ${r(b.x - c)} ${r(b.y)} ${r(b.x)} ${r(b.y)}`;
  }
  const c = dy * curvature;
  return `M${r(a.x)} ${r(a.y)}C${r(a.x)} ${r(a.y + c)} ${r(b.x)} ${r(b.y - c)} ${r(b.x)} ${r(b.y)}`;
}

/** The point on a box's edge facing another point: where a connector leaves the box. */
export function edgePoint(box: { x: number; y: number; width: number; height: number }, toward: { x: number; y: number }): { x: number; y: number } {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const sx = dx === 0 ? Infinity : box.width / 2 / Math.abs(dx);
  const sy = dy === 0 ? Infinity : box.height / 2 / Math.abs(dy);
  const s = Math.min(sx, sy);
  return { x: cx + dx * s, y: cy + dy * s };
}
