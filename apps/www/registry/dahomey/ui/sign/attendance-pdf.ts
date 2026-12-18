/*
 * The attendance sheet as a PDF, built in the browser with pdf-lib: one A4
 * landscape page per 12 participants, a column per time slot, the signatures
 * embedded as images, absences written out, totals per slot.
 */

import { PDFDocument, rgb, StandardFonts, type PDFImage } from "pdf-lib";
import type { SignatureValue } from "./sign-core";

export type AttendanceSlot = { id: string; label: string; start: string; end: string };
export type AttendanceParticipant = { id: string; name: string; email?: string; organisation?: string };
export type AttendanceMark = { signature: SignatureValue; at: string } | { absent: true; reason?: string };
export type AttendanceSession = { title: string; date: string; location?: string; trainer?: string; reference?: string };

export const markKey = (participantId: string, slotId: string) => `${participantId}:${slotId}`;
export const isSigned = (m: AttendanceMark | undefined): m is { signature: SignatureValue; at: string } => Boolean(m && "signature" in m);
export const isAbsent = (m: AttendanceMark | undefined): m is { absent: true; reason?: string } => Boolean(m && "absent" in m);

/** Present / absent / waiting counts for one slot. */
export function slotTotals(slotId: string, participants: AttendanceParticipant[], marks: Record<string, AttendanceMark | undefined>) {
  let present = 0;
  let absent = 0;
  for (const p of participants) {
    const m = marks[markKey(p.id, slotId)];
    if (isSigned(m)) present++;
    else if (isAbsent(m)) absent++;
  }
  return { present, absent, waiting: participants.length - present - absent, total: participants.length };
}

function bytesOf(dataUrl: string) {
  const b64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  if (typeof atob === "function") return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

const safe = (t: string) => t.replace(/[  ]/g, " ").replace(/[^\x20-\x7e -ÿ€«»‘’“”–—…]/g, "?");

export async function attendancePdf(session: AttendanceSession, slots: AttendanceSlot[], participants: AttendanceParticipant[], marks: Record<string, AttendanceMark | undefined>, locale = "fr-FR"): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Feuille d'émargement — ${session.title}`);
  doc.setProducer("Dahomey Design");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.086, 0.094, 0.114);
  const faint = rgb(0.42, 0.44, 0.48);
  const rule = rgb(0.87, 0.87, 0.85);
  const W = 841.89;
  const H = 595.28;
  const M = 40;
  const nameCol = 230;
  const rowH = 38;
  const perPage = 11;
  const slotW = (W - M * 2 - nameCol) / Math.max(1, slots.length);
  const images = new Map<string, PDFImage>();
  const day = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(session.date));
  const time = (iso: string) => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const pagesNeeded = Math.max(1, Math.ceil(participants.length / perPage));

  for (let pi = 0; pi < pagesNeeded; pi++) {
    const page = doc.addPage([W, H]);
    let y = H - M - 4;
    page.drawText("FEUILLE D'ÉMARGEMENT", { x: M, y, size: 8, font: bold, color: faint });
    if (session.reference) page.drawText(safe(session.reference), { x: W - M - regular.widthOfTextAtSize(safe(session.reference), 8), y, size: 8, font: regular, color: faint });
    y -= 22;
    page.drawText(safe(session.title), { x: M, y, size: 17, font: bold, color: ink });
    y -= 17;
    const sub = [day.charAt(0).toUpperCase() + day.slice(1), session.location, session.trainer ? `Intervenant : ${session.trainer}` : undefined].filter(Boolean).join("  ·  ");
    page.drawText(safe(sub), { x: M, y, size: 9.5, font: regular, color: faint });
    y -= 26;

    // Header row
    page.drawText("PARTICIPANT", { x: M, y, size: 7.5, font: bold, color: faint });
    slots.forEach((s, i) => {
      const x = M + nameCol + i * slotW;
      page.drawText(safe(s.label.toUpperCase()), { x: x + 8, y, size: 7.5, font: bold, color: faint });
      page.drawText(`${s.start} – ${s.end}`, { x: x + 8 + bold.widthOfTextAtSize(safe(s.label.toUpperCase()), 7.5) + 6, y, size: 7.5, font: regular, color: faint });
    });
    y -= 8;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.8, color: ink });

    for (const p of participants.slice(pi * perPage, (pi + 1) * perPage)) {
      const top = y;
      y -= rowH;
      page.drawText(safe(p.name), { x: M, y: top - 16, size: 10, font: bold, color: ink });
      const second = [p.organisation, p.email].filter(Boolean).join(" · ");
      if (second) page.drawText(safe(second), { x: M, y: top - 28, size: 8, font: regular, color: faint });
      for (const [i, s] of slots.entries()) {
        const x = M + nameCol + i * slotW;
        page.drawLine({ start: { x, y: top }, end: { x, y }, thickness: 0.5, color: rule });
        const m = marks[markKey(p.id, s.id)];
        if (isSigned(m)) {
          let img = images.get(m.signature.png);
          if (!img) {
            img = await doc.embedPng(bytesOf(m.signature.png));
            images.set(m.signature.png, img);
          }
          const maxW = slotW - 70;
          const maxH = rowH - 10;
          const k = Math.min(maxW / img.width, maxH / img.height);
          page.drawImage(img, { x: x + 8, y: y + (rowH - img.height * k) / 2, width: img.width * k, height: img.height * k });
          page.drawText(time(m.at), { x: x + slotW - 40, y: y + rowH / 2 - 3, size: 8, font: regular, color: faint });
        } else if (isAbsent(m)) {
          page.drawText(safe(m.reason ? `Absent · ${m.reason}` : "Absent"), { x: x + 8, y: y + rowH / 2 - 3, size: 9, font: bold, color: rgb(0.55, 0.11, 0.14) });
        }
      }
      page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: rule });
    }

    // Totals on the last page
    if (pi === pagesNeeded - 1) {
      y -= 18;
      page.drawText("TOTAL", { x: M, y, size: 7.5, font: bold, color: faint });
      slots.forEach((s, i) => {
        const t = slotTotals(s.id, participants, marks);
        page.drawText(`${t.present} présent${t.present > 1 ? "s" : ""} · ${t.absent} absent${t.absent > 1 ? "s" : ""} · sur ${t.total}`, { x: M + nameCol + i * slotW + 8, y, size: 8.5, font: regular, color: ink });
      });
    }
    page.drawText(safe(`Page ${pi + 1} / ${pagesNeeded}`), { x: W - M - 50, y: 24, size: 8, font: regular, color: faint });
  }
  return doc.save();
}
