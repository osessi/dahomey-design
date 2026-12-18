/*
 * The shared model of the signature family: fields, recipients, signature values,
 * the mapping between what the screen shows and PDF user space, and the signing
 * progress of one recipient. Pure functions, no React; only `downloadPdf` touches
 * the DOM, when called. Usable on the
 * server, in tests and in workers.
 *
 * Coordinates. A field's rect is stored as fractions of its page as displayed
 * (0..1, origin top-left), so it survives any zoom level and any screen. PDF user
 * space is in points with its origin at the bottom-left of the page box and may be
 * rotated by the page's /Rotate entry; `displayToPdf` and `pdfPlacement` take care
 * of both.
 */

export const FIELD_KINDS = ["signature", "initials", "date", "text", "checkbox"] as const;
export type FieldKind = (typeof FIELD_KINDS)[number];

export const FIELD_LABELS: Record<FieldKind, string> = {
  signature: "Signature",
  initials: "Initiales",
  date: "Date",
  text: "Texte",
  checkbox: "Case à cocher",
};

/** A rectangle in fractions of the displayed page (0..1, origin top-left). */
export type Rect = { x: number; y: number; width: number; height: number };

export type SignField = {
  id: string;
  kind: FieldKind;
  /** 0-based page index. */
  page: number;
  rect: Rect;
  recipientId: string;
  /** Required unless false. Checkboxes are optional by default. */
  required?: boolean;
  /** Placeholder for text fields, e.g. « Fonction ». */
  label?: string;
};

export const RECIPIENT_ROLES = ["signer", "approver", "viewer", "cc"] as const;
export type RecipientRole = (typeof RECIPIENT_ROLES)[number];

export const ROLE_LABELS: Record<RecipientRole, string> = {
  signer: "Signataire",
  approver: "Approbateur",
  viewer: "Lecteur",
  cc: "En copie",
};

export type Recipient = {
  id: string;
  name: string;
  email: string;
  role: RecipientRole;
};

/**
 * Recipient colours: the three theme colours first, then mixes of them, so every
 * theme keeps its own palette. Index by the recipient's position.
 */
export const RECIPIENT_TONES = [
  "var(--primary)",
  "var(--brand-2, var(--primary))",
  "var(--brand-3, var(--primary))",
  "color-mix(in oklab, var(--primary) 50%, var(--brand-2, var(--primary)))",
  "color-mix(in oklab, var(--brand-2, var(--primary)) 50%, var(--brand-3, var(--primary)))",
  "color-mix(in oklab, var(--brand-3, var(--primary)) 50%, var(--primary))",
] as const;

/**
 * Text on a tone: black or white from the tone's lightness (OKLCH L above 0.6 → black), so
 * initials stay readable on every theme colour. Browsers without relative colours keep the
 * element's own text colour (white).
 */
export const inkOn = (tone: string) => ({ color: `oklch(from ${tone} clamp(0, (0.6 - l) * 1000, 1) 0 0)` });

export const recipientTone = (index: number) => RECIPIENT_TONES[((index % RECIPIENT_TONES.length) + RECIPIENT_TONES.length) % RECIPIENT_TONES.length];

/** Two letters for an avatar: « Awa Dossou » → « AD ». */
export function initialsOf(name: string): string {
  const words = name.trim().split(/[\s-]+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : (words[0][1] ?? "");
  return (first + last).toUpperCase();
}

/** Ink colours for signatures: paper inks, the same in every theme. */
export const INKS = {
  black: { label: "Encre noire", color: "#16181d" },
  blue: { label: "Encre bleue", color: "#1d3a8a" },
} as const;
export type InkName = keyof typeof INKS;

/** A signature or initials, as drawn, typed or imported. */
export type SignatureValue = {
  mode: "draw" | "type" | "upload";
  /** PNG data URL, transparent background, at twice the box size or more. */
  png: string;
  /** Standalone SVG: vector paths when drawn, the PNG embedded otherwise. */
  svg: string;
  /** Size of the drawing box in CSS pixels (the aspect ratio of the signature). */
  width: number;
  height: number;
  /** Ink as a hex colour. */
  ink: string;
  /** Vector outlines in the drawing box, y down (drawn signatures only). */
  paths?: string[];
  /** The typed name (typed signatures only). */
  text?: string;
};

export type FieldValue = SignatureValue | string | boolean;

export const isSignatureValue = (v: FieldValue | undefined): v is SignatureValue => typeof v === "object" && v !== null && "png" in v;

/** Default field sizes in PDF points, close to what people expect on paper. */
export const FIELD_SIZES: Record<FieldKind, { width: number; height: number }> = {
  signature: { width: 170, height: 54 },
  initials: { width: 64, height: 40 },
  date: { width: 110, height: 26 },
  text: { width: 170, height: 26 },
  checkbox: { width: 18, height: 18 },
};

/** The smallest a field can be resized to, in points. */
export const MIN_FIELD_SIZE = { width: 14, height: 14 };

export type PageBox = {
  /** The page box (crop box) in PDF points, before rotation. */
  x?: number;
  y?: number;
  width: number;
  height: number;
  /** The page's /Rotate, clockwise, in degrees. */
  rotation?: number;
};

const normRotation = (r = 0) => (((Math.round(r / 90) * 90) % 360) + 360) % 360;

/** Size of the page as displayed (width and height swap at 90° and 270°). */
export function displaySize(page: PageBox): { width: number; height: number } {
  const r = normRotation(page.rotation);
  return r === 90 || r === 270 ? { width: page.height, height: page.width } : { width: page.width, height: page.height };
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** A point of the displayed page (fractions, origin top-left) in PDF user space (points). */
export function displayToPdf(u: number, v: number, page: PageBox): { x: number; y: number } {
  const { width: W, height: H } = page;
  const ox = page.x ?? 0;
  const oy = page.y ?? 0;
  switch (normRotation(page.rotation)) {
    case 90:
      return { x: ox + v * W, y: oy + u * H };
    case 180:
      return { x: ox + (1 - u) * W, y: oy + v * H };
    case 270:
      return { x: ox + (1 - v) * W, y: oy + (1 - u) * H };
    default:
      return { x: ox + u * W, y: oy + (1 - v) * H };
  }
}

/** The inverse of `displayToPdf`. */
export function pdfToDisplay(x: number, y: number, page: PageBox): { u: number; v: number } {
  const X = (x - (page.x ?? 0)) / page.width;
  const Y = (y - (page.y ?? 0)) / page.height;
  switch (normRotation(page.rotation)) {
    case 90:
      return { u: Y, v: X };
    case 180:
      return { u: 1 - X, v: Y };
    case 270:
      return { u: 1 - Y, v: 1 - X };
    default:
      return { u: X, v: 1 - Y };
  }
}

/** A displayed rect as an axis-aligned rectangle of PDF user space. */
export function toPdfRect(rect: Rect, page: PageBox): { x: number; y: number; width: number; height: number } {
  const a = displayToPdf(rect.x, rect.y, page);
  const b = displayToPdf(rect.x + rect.width, rect.y + rect.height, page);
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) };
}

/**
 * Where and how to draw something that must look upright on the displayed page:
 * the anchor in PDF user space, the counter-clockwise rotation to apply (pdf-lib's
 * `rotate`), and the size along the drawing's own axes. `corner` is the corner of
 * the rect the anchor stands for: bottom-left for images and text, top-left for
 * SVG paths (pdf-lib draws them downwards from the anchor).
 */
export function pdfPlacement(rect: Rect, page: PageBox, corner: "bottom-left" | "top-left" = "bottom-left") {
  const shown = displaySize(page);
  const anchor = displayToPdf(rect.x, corner === "top-left" ? rect.y : rect.y + rect.height, page);
  return { x: anchor.x, y: anchor.y, rotate: normRotation(page.rotation), width: rect.width * shown.width, height: rect.height * shown.height };
}

/** Pixels of an on-screen page (its element's size) to page fractions. */
export function viewportToRect(px: { x: number; y: number; width: number; height: number }, viewport: { width: number; height: number }): Rect {
  return { x: px.x / viewport.width, y: px.y / viewport.height, width: px.width / viewport.width, height: px.height / viewport.height };
}

/** Page fractions to pixels of an on-screen page. */
export function rectToViewport(rect: Rect, viewport: { width: number; height: number }) {
  return { x: rect.x * viewport.width, y: rect.y * viewport.height, width: rect.width * viewport.width, height: rect.height * viewport.height };
}

/** Keeps a rect inside its page and at least `min` (fractions) in size. */
export function clampRect(rect: Rect, min: { width: number; height: number } = { width: 0.01, height: 0.01 }): Rect {
  const width = clamp(rect.width, min.width, 1);
  const height = clamp(rect.height, min.height, 1);
  return { x: clamp(rect.x, 0, 1 - width), y: clamp(rect.y, 0, 1 - height), width, height };
}

/** The default rect of a new field centred on a point of the page (fractions). */
export function defaultFieldRect(kind: FieldKind, center: { x: number; y: number }, page: PageBox): Rect {
  const shown = displaySize(page);
  const size = FIELD_SIZES[kind];
  const width = size.width / shown.width;
  const height = size.height / shown.height;
  return clampRect({ x: center.x - width / 2, y: center.y - height / 2, width, height });
}

/** The smallest rect of a field kind, as page fractions. */
export function minFieldRect(page: PageBox) {
  const shown = displaySize(page);
  return { width: MIN_FIELD_SIZE.width / shown.width, height: MIN_FIELD_SIZE.height / shown.height };
}

export const isRequired = (f: SignField) => f.required ?? f.kind !== "checkbox";

/** Whether a value fills a field. */
export function isFilled(field: SignField, value: FieldValue | undefined): boolean {
  if (value === undefined) return false;
  if (field.kind === "signature" || field.kind === "initials") return isSignatureValue(value);
  if (field.kind === "checkbox") return value === true;
  return typeof value === "string" && value.trim().length > 0;
}

/** Reading order on paper: page, then top to bottom, then left to right. */
export function readingOrder(a: SignField, b: SignField): number {
  if (a.page !== b.page) return a.page - b.page;
  const dy = a.rect.y - b.rect.y;
  if (Math.abs(dy) > 0.012) return dy;
  return a.rect.x - b.rect.x;
}

export type SigningProgress = {
  /** The recipient's fields, in reading order. */
  fields: SignField[];
  required: number;
  done: number;
  /** Required fields still empty. */
  remaining: number;
  /** The next required field to fill, or the next empty optional one, or null. */
  next: SignField | null;
  /** All required fields are filled. */
  complete: boolean;
};

/** Where one recipient stands: what is left, and which field comes next after `after`. */
export function signingProgress(fields: SignField[], values: Record<string, FieldValue | undefined>, recipientId: string, after?: string): SigningProgress {
  const mine = fields.filter((f) => f.recipientId === recipientId).sort(readingOrder);
  const requiredFields = mine.filter(isRequired);
  const done = requiredFields.filter((f) => isFilled(f, values[f.id])).length;
  const empty = mine.filter((f) => !isFilled(f, values[f.id]));
  const emptyRequired = empty.filter(isRequired);
  // Next: the first empty required field after the current one, wrapping round.
  const start = after ? mine.findIndex((f) => f.id === after) : -1;
  const rotated = start >= 0 ? [...mine.slice(start + 1), ...mine.slice(0, start + 1)] : mine;
  const next = rotated.find((f) => isRequired(f) && !isFilled(f, values[f.id])) ?? null;
  return {
    fields: mine,
    required: requiredFields.length,
    done,
    remaining: emptyRequired.length,
    next,
    complete: emptyRequired.length === 0,
  };
}

let counter = 0;
/** A short unique id (random when the platform has it). */
export function uid(prefix = "f"): string {
  const random = globalThis.crypto?.randomUUID?.().slice(0, 8);
  counter += 1;
  return `${prefix}_${random ?? `${Date.now().toString(36)}${counter}`}`;
}

/** French date as written on a signed document: « 03/12/2026 ». */
export function formatSignDate(date: Date, locale = "fr-FR"): string {
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

/** Date and time for a timeline: « 3 déc. 2026, 14:05 ». */
export function formatSignDateTime(date: Date | string, locale = "fr-FR"): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(date));
}

/** Starts a download of bytes in the browser (call it from an event handler). */
export function downloadPdf(bytes: Uint8Array | Blob, filename: string, type = "application/pdf") {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
