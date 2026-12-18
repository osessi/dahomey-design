/*
 * Writes the filled fields into the PDF itself, in the browser, with pdf-lib:
 * drawn signatures as vector paths, typed and imported ones as images, dates and
 * text in Helvetica, ticks as vector marks. Optionally appends a certificate page
 * (who signed what, when, and the SHA-256 of the original file).
 */

import { degrees, PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import { FIELD_LABELS, isSignatureValue, pdfPlacement, ROLE_LABELS, type FieldValue, type PageBox, type Recipient, type SignField, type SignatureValue } from "./sign-core";

export type CertificateEntry = { recipient: Recipient; signedAt?: string; viewedAt?: string; sentAt?: string };

export type StampOptions = {
  /** Append a certificate page. */
  certificate?: {
    title: string;
    envelopeId: string;
    entries: CertificateEntry[];
    completedAt?: string;
    /** Locale for dates on the certificate. */
    locale?: string;
  };
  /** Document metadata. */
  meta?: { title?: string; author?: string; producer?: string };
};

const INK_TEXT = rgb(0.086, 0.094, 0.114);

function hexToRgb(hex: string) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return INK_TEXT;
  return rgb(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255);
}

/** The visible page box of a pdf-lib page, as the viewer shows it. */
export function pageBoxOf(page: PDFPage): PageBox {
  const box = page.getCropBox();
  return { x: box.x, y: box.y, width: box.width, height: box.height, rotation: page.getRotation().angle };
}

function dataUrlBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  if (typeof atob === "function") {
    const bin = atob(base64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return Uint8Array.from(Buffer.from(base64, "base64"));
}

/** Fits a w×h box inside the rect, centred, keeping its ratio. */
function fit(w: number, h: number, box: { width: number; height: number }, pad = 0.06) {
  const bw = box.width * (1 - pad * 2);
  const bh = box.height * (1 - pad * 2);
  const scale = Math.min(bw / w, bh / h);
  return { scale, dx: (box.width - w * scale) / 2, dy: (box.height - h * scale) / 2 };
}

/** Moves an anchor along the drawing's own axes, in a page rotated `rotate` degrees counter-clockwise. */
function offset(anchor: { x: number; y: number }, rotate: number, dx: number, dy: number) {
  const a = (rotate * Math.PI) / 180;
  return { x: anchor.x + dx * Math.cos(a) - dy * Math.sin(a), y: anchor.y + dx * Math.sin(a) + dy * Math.cos(a) };
}

async function drawSignature(doc: PDFDocument, page: PDFPage, field: SignField, value: SignatureValue, box: PageBox) {
  if (value.paths?.length) {
    // Vector: SVG paths are drawn downwards from the top-left corner.
    const place = pdfPlacement(field.rect, box, "top-left");
    const { scale, dx, dy } = fit(value.width, value.height, place);
    const at = offset(place, place.rotate, dx, -dy);
    for (const d of value.paths) page.drawSvgPath(d, { x: at.x, y: at.y, scale, rotate: degrees(place.rotate), color: hexToRgb(value.ink) });
    return;
  }
  const image = await doc.embedPng(dataUrlBytes(value.png));
  const place = pdfPlacement(field.rect, box, "bottom-left");
  const { scale, dx, dy } = fit(image.width, image.height, place);
  const at = offset(place, place.rotate, dx, dy);
  page.drawImage(image, { x: at.x, y: at.y, width: image.width * scale, height: image.height * scale, rotate: degrees(place.rotate) });
}

function drawText(page: PDFPage, field: SignField, text: string, font: PDFFont, box: PageBox) {
  const place = pdfPlacement(field.rect, box, "bottom-left");
  let size = Math.min(11, place.height * 0.62);
  const maxWidth = place.width - 6;
  while (size > 5 && font.widthOfTextAtSize(text, size) > maxWidth) size -= 0.5;
  const baseline = (place.height - font.heightAtSize(size, { descender: false })) / 2;
  const at = offset(place, place.rotate, 3, Math.max(1, baseline));
  page.drawText(text, { x: at.x, y: at.y, size, font, color: INK_TEXT, rotate: degrees(place.rotate) });
}

function drawTick(page: PDFPage, field: SignField, box: PageBox) {
  const place = pdfPlacement(field.rect, box, "top-left");
  const s = Math.min(place.width, place.height);
  const at = offset(place, place.rotate, (place.width - s) / 2, -(place.height - s) / 2);
  // A tick in a 24-unit box, drawn as a filled shape so it prints crisply.
  page.drawSvgPath("M4.5 12.8 L9.4 17.6 L19.6 6.6 L18 5 L9.4 14.4 L6.1 11.2 Z", { x: at.x, y: at.y, scale: s / 24, rotate: degrees(place.rotate), color: INK_TEXT });
}

/** Lowercase hex SHA-256 of some bytes (Web Crypto). */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function dateTime(iso: string | undefined, locale: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(new Date(iso));
}

/** Helvetica speaks WinAnsi only: replace what it cannot draw. */
function winAnsi(text: string) {
  return text.replace(/[  ]/g, " ").replace(/[^\x20-\x7e -ÿ€«»‘’“”–—…]/g, "?");
}

async function appendCertificate(doc: PDFDocument, original: Uint8Array, cert: NonNullable<StampOptions["certificate"]>, fields: SignField[]) {
  const locale = cert.locale ?? "fr-FR";
  const page = doc.addPage([595.28, 841.89]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);
  const faint = rgb(0.42, 0.44, 0.48);
  const rule = rgb(0.88, 0.88, 0.86);
  const left = 56;
  let y = 841.89 - 72;

  page.drawText("Certificat de signature", { x: left, y, size: 20, font: bold, color: INK_TEXT });
  y -= 22;
  page.drawText(winAnsi(cert.title), { x: left, y, size: 11, font: regular, color: faint });
  y -= 34;

  const row = (label: string, value: string, font = regular) => {
    page.drawText(label.toUpperCase(), { x: left, y, size: 7.5, font: bold, color: faint });
    page.drawText(winAnsi(value), { x: left + 150, y, size: 9.5, font, color: INK_TEXT });
    y -= 18;
  };
  row("Enveloppe", cert.envelopeId, mono);
  row("Terminé le", dateTime(cert.completedAt, locale));
  row("Pages", String(doc.getPageCount() - 1));
  row("Champs remplis", String(fields.length));
  y -= 4;
  page.drawText("EMPREINTE SHA-256 DU DOCUMENT D'ORIGINE", { x: left, y, size: 7.5, font: bold, color: faint });
  y -= 14;
  const hash = await sha256Hex(original);
  page.drawText(hash.slice(0, 32), { x: left, y, size: 9, font: mono, color: INK_TEXT });
  y -= 12;
  page.drawText(hash.slice(32), { x: left, y, size: 9, font: mono, color: INK_TEXT });
  y -= 30;

  page.drawText("Destinataires", { x: left, y, size: 12, font: bold, color: INK_TEXT });
  y -= 10;
  for (const entry of cert.entries) {
    page.drawLine({ start: { x: left, y }, end: { x: 595.28 - left, y }, thickness: 0.6, color: rule });
    y -= 18;
    const r = entry.recipient;
    const count = fields.filter((f) => f.recipientId === r.id).length;
    page.drawText(winAnsi(r.name), { x: left, y, size: 10.5, font: bold, color: INK_TEXT });
    page.drawText(winAnsi(`${ROLE_LABELS[r.role]}${count ? ` · ${count} champ${count > 1 ? "s" : ""}` : ""}`), { x: 595.28 - left - 160, y, size: 9, font: regular, color: faint });
    y -= 14;
    page.drawText(winAnsi(r.email), { x: left, y, size: 9, font: regular, color: faint });
    y -= 16;
    const steps: [string, string | undefined][] = [
      ["Envoyé", entry.sentAt],
      ["Consulté", entry.viewedAt],
      [r.role === "approver" ? "Approuvé" : "Signé", entry.signedAt],
    ];
    let x = left;
    for (const [label, at] of steps) {
      page.drawText(label.toUpperCase(), { x, y, size: 7, font: bold, color: faint });
      page.drawText(winAnsi(dateTime(at, locale)), { x, y: y - 11, size: 8.5, font: regular, color: INK_TEXT });
      x += 160;
    }
    y -= 30;
    if (y < 120) break;
  }
  page.drawLine({ start: { x: left, y }, end: { x: 595.28 - left, y }, thickness: 0.6, color: rule });
  page.drawText(winAnsi(`Types de champs : ${[...new Set(fields.map((f) => FIELD_LABELS[f.kind]))].join(", ")}.`), { x: left, y: 64, size: 8, font: regular, color: faint });
}

/**
 * Returns a new PDF with every filled field drawn at its place. Fields without a
 * value are left out. Throws if the file is not a PDF pdf-lib can read.
 */
export async function stampPdf(original: Uint8Array | ArrayBuffer, fields: SignField[], values: Record<string, FieldValue | undefined>, options: StampOptions = {}): Promise<Uint8Array> {
  const bytes = original instanceof Uint8Array ? original : new Uint8Array(original);
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pages = doc.getPages();
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);

  for (const field of fields) {
    const value = values[field.id];
    const page = pages[field.page];
    if (value === undefined || !page) continue;
    const box = pageBoxOf(page);
    if ((field.kind === "signature" || field.kind === "initials") && isSignatureValue(value)) await drawSignature(doc, page, field, value, box);
    else if (field.kind === "checkbox" && value === true) drawTick(page, field, box);
    else if ((field.kind === "date" || field.kind === "text") && typeof value === "string" && value.trim()) drawText(page, field, winAnsi(value.trim()), helvetica, box);
  }

  if (options.certificate) await appendCertificate(doc, bytes, options.certificate, fields.filter((f) => values[f.id] !== undefined));
  if (options.meta?.title) doc.setTitle(options.meta.title);
  if (options.meta?.author) doc.setAuthor(options.meta.author);
  doc.setProducer(options.meta?.producer ?? "Dahomey Design");
  doc.setModificationDate(new Date());
  return doc.save();
}

export { downloadPdf } from "./sign-core";
