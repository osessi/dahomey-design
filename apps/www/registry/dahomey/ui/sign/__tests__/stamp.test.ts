import { PDFDocument, PDFName, PDFDict, StandardFonts, degrees } from "pdf-lib";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeAll, describe, expect, it } from "vitest";
import type { FieldValue, SignField, SignatureValue } from "../sign-core";
import { sha256Hex, stampPdf } from "../stamp-pdf";

GlobalWorkerOptions.workerSrc = new URL("../../../../../node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url).href;

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

let original: Uint8Array;

beforeAll(async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText("Page one", { x: 50, y: 800, size: 12, font });
  const turned = doc.addPage([595, 842]);
  turned.setRotation(degrees(90));
  original = await doc.save();
});

const field = (id: string, kind: SignField["kind"], page: number, rect: SignField["rect"]): SignField => ({ id, kind, page, rect, recipientId: "a" });

const drawn: SignatureValue = {
  mode: "draw",
  png: PNG,
  svg: "<svg/>",
  width: 400,
  height: 160,
  ink: "#1d3a8a",
  paths: ["M10 80 L390 80 L390 90 L10 90 Z"],
};
const typed: SignatureValue = { mode: "type", png: PNG, svg: "<svg/>", width: 400, height: 160, ink: "#16181d", text: "Awa Dossou" };

async function textItems(bytes: Uint8Array) {
  const task = getDocument({ data: bytes.slice(), useSystemFonts: false });
  const pdf = await task.promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const content = await (await pdf.getPage(i)).getTextContent();
    pages.push(content.items.filter((it) => "str" in it).map((it) => ({ str: (it as { str: string }).str, x: (it as { transform: number[] }).transform[4], y: (it as { transform: number[] }).transform[5], t: (it as { transform: number[] }).transform })));
  }
  await task.destroy();
  return pages;
}

function xObjects(page: { node: PDFDict }) {
  const resources = page.node.lookup(PDFName.of("Resources"), PDFDict);
  const xo = resources.lookup(PDFName.of("XObject"));
  return xo instanceof PDFDict ? xo.keys().length : 0;
}

describe("stampPdf", () => {
  it("writes text and dates where the field sits on the displayed page", async () => {
    const fields = [field("t", "text", 0, { x: 0.1, y: 0.5, width: 0.4, height: 0.04 }), field("d", "date", 0, { x: 0.6, y: 0.9, width: 0.2, height: 0.03 })];
    const out = await stampPdf(original, fields, { t: "Directrice générale", d: "03/12/2026" });
    const [page] = await textItems(out);
    const text = page.find((i) => i.str === "Directrice générale")!;
    expect(text).toBeDefined();
    // Inside the field's box in PDF points: x from 59.5, y between 842·0.46 and 842·0.5.
    expect(text.x).toBeGreaterThan(59.5);
    expect(text.x).toBeLessThan(59.5 + 10);
    expect(text.y).toBeGreaterThan(842 * 0.46);
    expect(text.y).toBeLessThan(842 * 0.5);
    const date = page.find((i) => i.str === "03/12/2026")!;
    expect(date.x).toBeGreaterThan(595 * 0.6);
    expect(date.y).toBeLessThan(842 * 0.1);
  });

  it("turns text with a rotated page so it reads upright on screen", async () => {
    const out = await stampPdf(original, [field("t", "text", 1, { x: 0.1, y: 0.1, width: 0.4, height: 0.05 })], { t: "Tourné" });
    const [, page] = await textItems(out);
    const item = page.find((i) => i.str === "Tourné")!;
    // A 90° counter-clockwise text matrix: [0, s, -s, 0, x, y].
    expect(item.t[0]).toBeCloseTo(0, 5);
    expect(item.t[1]).toBeGreaterThan(0);
    // Displayed top-left area of a page rotated 90°: x = v·W is small, y = u·H is small.
    expect(item.x).toBeLessThan(595 * 0.15 + 2);
    expect(item.y).toBeLessThan(842 * 0.15);
  });

  it("embeds imported and typed signatures as images and drawn ones as vectors", async () => {
    const fields = [field("s1", "signature", 0, { x: 0.1, y: 0.7, width: 0.3, height: 0.06 }), field("s2", "initials", 0, { x: 0.6, y: 0.7, width: 0.1, height: 0.05 }), field("c", "checkbox", 0, { x: 0.1, y: 0.8, width: 0.03, height: 0.02 })];
    const vector = await PDFDocument.load(await stampPdf(original, fields, { s1: drawn, c: true }));
    expect(xObjects(vector.getPage(0) as never)).toBe(0);
    const image = await PDFDocument.load(await stampPdf(original, fields, { s1: typed, s2: typed }));
    expect(xObjects(image.getPage(0) as never)).toBe(2);
  });

  it("leaves empty or mismatched values out", async () => {
    const values: Record<string, FieldValue | undefined> = { s: "not a signature", c: false, t: "   " };
    const fields = [field("s", "signature", 0, { x: 0, y: 0, width: 0.2, height: 0.1 }), field("c", "checkbox", 0, { x: 0, y: 0.5, width: 0.03, height: 0.02 }), field("t", "text", 0, { x: 0, y: 0.6, width: 0.2, height: 0.03 })];
    const [page] = await textItems(await stampPdf(original, fields, values));
    expect(page.map((i) => i.str).filter(Boolean)).toEqual(["Page one"]);
  });

  it("appends a certificate with the SHA-256 of the original and every recipient", async () => {
    const out = await stampPdf(original, [field("t", "text", 0, { x: 0.1, y: 0.1, width: 0.3, height: 0.03 })], { t: "ok" }, {
      certificate: {
        title: "Accord de prestation",
        envelopeId: "env_42",
        completedAt: "2026-12-03T10:00:00.000Z",
        entries: [{ recipient: { id: "a", name: "Awa Dossou", email: "awa@example.com", role: "signer" }, sentAt: "2026-12-03T09:00:00.000Z", signedAt: "2026-12-03T10:00:00.000Z" }],
      },
      meta: { title: "Accord signé" },
    });
    const doc = await PDFDocument.load(out, { updateMetadata: false });
    expect(doc.getPageCount()).toBe(3);
    expect(doc.getTitle()).toBe("Accord signé");
    expect(doc.getProducer()).toBe("Dahomey Design");
    const pages = await textItems(out);
    const text = pages[2].map((i) => i.str).join(" ");
    const hash = await sha256Hex(original);
    expect(text).toContain("Certificat de signature");
    expect(text).toContain("env_42");
    expect(text).toContain("Awa Dossou");
    expect(text).toContain(hash.slice(0, 32));
    expect(text).toContain(hash.slice(32));
  });

  it("rejects a file that is not a PDF", async () => {
    await expect(stampPdf(new TextEncoder().encode("hello"), [], {})).rejects.toThrow();
  });
});
