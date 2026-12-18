import { describe, expect, it } from "vitest";
import {
  clampRect,
  defaultFieldRect,
  displaySize,
  displayToPdf,
  initialsOf,
  pdfPlacement,
  pdfToDisplay,
  rectToViewport,
  signingProgress,
  toPdfRect,
  viewportToRect,
  type PageBox,
  type SignField,
} from "../sign-core";

const A4: PageBox = { width: 595, height: 842 };
const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);

describe("viewport ↔ page fractions", () => {
  it("maps pixels of the on-screen page to fractions and back, at any zoom", () => {
    for (const zoom of [0.5, 1, 1.75]) {
      const viewport = { width: 595 * zoom, height: 842 * zoom };
      const px = { x: 119 * zoom, y: 421 * zoom, width: 170 * zoom, height: 54 * zoom };
      const rect = viewportToRect(px, viewport);
      close(rect.x, 0.2);
      close(rect.y, 0.5);
      close(rect.width, 170 / 595);
      const back = rectToViewport(rect, viewport);
      close(back.x, px.x);
      close(back.height, px.height);
    }
  });
});

describe("display → PDF points", () => {
  it("flips the y axis on an unrotated page", () => {
    expect(displayToPdf(0, 0, A4)).toEqual({ x: 0, y: 842 });
    expect(displayToPdf(1, 1, A4)).toEqual({ x: 595, y: 0 });
    const r = toPdfRect({ x: 0.1, y: 0.2, width: 0.3, height: 0.05 }, A4);
    close(r.x, 59.5);
    close(r.y, 842 * (1 - 0.25));
    close(r.width, 178.5);
    close(r.height, 42.1);
  });

  it("adds the page box origin (crop box not at 0,0)", () => {
    expect(displayToPdf(0, 1, { ...A4, x: 20, y: 30 })).toEqual({ x: 20, y: 30 });
  });

  it.each([0, 90, 180, 270])("round-trips every corner at %i°", (rotation) => {
    const page = { ...A4, rotation };
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0.3, 0.7]]) {
      const p = displayToPdf(u, v, page);
      const back = pdfToDisplay(p.x, p.y, page);
      close(back.u, u);
      close(back.v, v);
    }
  });

  it("puts the displayed top-left where a clockwise rotation brings it", () => {
    // At 90° the left edge of the page is shown on top: the displayed top-left is the user-space origin.
    expect(displayToPdf(0, 0, { ...A4, rotation: 90 })).toEqual({ x: 0, y: 0 });
    expect(displayToPdf(0, 0, { ...A4, rotation: 180 })).toEqual({ x: 595, y: 0 });
    expect(displayToPdf(0, 0, { ...A4, rotation: 270 })).toEqual({ x: 595, y: 842 });
    expect(displayToPdf(0, 0, { ...A4, rotation: -90 })).toEqual({ x: 595, y: 842 });
  });

  it("swaps the displayed size at 90° and 270°", () => {
    expect(displaySize({ ...A4, rotation: 90 })).toEqual({ width: 842, height: 595 });
    expect(displaySize({ ...A4, rotation: 180 })).toEqual({ width: 595, height: 842 });
  });

  it("gives an upright placement: anchor, rotation and size along the drawing's axes", () => {
    const rect = { x: 0.1, y: 0.2, width: 0.25, height: 0.05 };
    const flat = pdfPlacement(rect, A4);
    expect(flat.rotate).toBe(0);
    close(flat.x, 59.5);
    close(flat.y, 842 * 0.75);
    close(flat.width, 0.25 * 595);
    const turned = pdfPlacement(rect, { ...A4, rotation: 90 });
    expect(turned.rotate).toBe(90);
    close(turned.width, 0.25 * 842); // along the displayed width, which is the page height
    close(turned.height, 0.05 * 595);
    // Bottom-left of the displayed rect: u = 0.1, v = 0.25 → x = v·W, y = u·H.
    close(turned.x, 0.25 * 595);
    close(turned.y, 0.1 * 842);
    const top = pdfPlacement(rect, A4, "top-left");
    close(top.y, 842 * 0.8);
  });
});

describe("rect helpers", () => {
  it("keeps a rect inside its page and above a minimum size", () => {
    expect(clampRect({ x: 0.95, y: -0.1, width: 0.2, height: 0.001 }, { width: 0.02, height: 0.02 })).toEqual({ x: 0.8, y: 0, width: 0.2, height: 0.02 });
  });

  it("centres a new field on the drop point, at its size in points", () => {
    const r = defaultFieldRect("signature", { x: 0.5, y: 0.5 }, A4);
    close(r.width * 595, 170);
    close(r.height * 842, 54);
    close(r.x + r.width / 2, 0.5);
    const edge = defaultFieldRect("signature", { x: 0.99, y: 0.99 }, A4);
    expect(edge.x + edge.width).toBeLessThanOrEqual(1);
    expect(edge.y + edge.height).toBeLessThanOrEqual(1);
  });

  it("writes initials from a name", () => {
    expect(initialsOf("Awa Dossou")).toBe("AD");
    expect(initialsOf("Jean-Marc Ahouandjinou")).toBe("JA");
    expect(initialsOf("Koffi")).toBe("KO");
    expect(initialsOf("  ")).toBe("?");
  });
});

describe("signing progress", () => {
  const f = (id: string, page: number, y: number, x = 0.1, extra: Partial<SignField> = {}): SignField => ({
    id,
    kind: "text",
    page,
    rect: { x, y, width: 0.2, height: 0.03 },
    recipientId: "a",
    ...extra,
  });
  const fields = [f("c", 1, 0.1), f("a", 0, 0.5), f("b", 0, 0.5, 0.6), f("box", 0, 0.9, 0.1, { kind: "checkbox" }), f("other", 0, 0.1, 0.1, { recipientId: "b" })];

  it("orders fields like a reader and counts only required ones", () => {
    const p = signingProgress(fields, {}, "a");
    expect(p.fields.map((x) => x.id)).toEqual(["a", "b", "box", "c"]);
    expect(p.required).toBe(3);
    expect(p.remaining).toBe(3);
    expect(p.next?.id).toBe("a");
    expect(p.complete).toBe(false);
  });

  it("moves to the next empty required field after the current one, wrapping", () => {
    expect(signingProgress(fields, { a: "x" }, "a", "a").next?.id).toBe("b");
    expect(signingProgress(fields, { b: "x" }, "a", "c").next?.id).toBe("a");
  });

  it("completes when every required field is filled, checkboxes being optional", () => {
    const p = signingProgress(fields, { a: "x", b: "y", c: "z" }, "a");
    expect(p.complete).toBe(true);
    expect(p.next).toBeNull();
    expect(p.done).toBe(3);
    expect(signingProgress(fields, { a: "x", b: " ", c: "z" }, "a").complete).toBe(false);
  });
});
