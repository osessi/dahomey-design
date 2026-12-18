import { describe, expect, it } from "vitest";
import {
  bounceKeyframes,
  connectorPath,
  countAt,
  documentState,
  dunningState,
  edgePoint,
  einvoiceChecks,
  facetCounts,
  fileKind,
  formatBytes,
  frVatValid,
  groupByDay,
  dayLabel,
  hashBits,
  ibanValid,
  invoiceTotals,
  kenBurns,
  luhn,
  maskIban,
  matchRanges,
  normalize,
  reviewReducer,
  searchEntries,
  sirenValid,
  toCiiXml,
  toCsv,
  unitPricing,
  vatBreakdown,
  type EInvoice,
} from "../refined-screens-core";

describe("search and export", () => {
  const people = [
    { id: "1", name: "Élodie Hounkpè", role: "Formatrice", city: "Cotonou", group: "Littoral", tags: ["Paie", "Comptabilité"] },
    { id: "2", name: "Koffi Agbodjan", role: "Consultant qualité", city: "Porto-Novo", group: "Ouémé", tags: ["Audit"] },
    { id: "3", name: "Awa Mensah", role: "Formatrice", city: "Cotonou", group: "Littoral", tags: ["Pédagogie"] },
  ];

  it("normalises accents, case and spaces", () => {
    expect(normalize("  Élodie   HOUNKPÈ ")).toBe("elodie hounkpe");
  });

  it("matches every word, accents ignored, and applies filters (arrays too)", () => {
    expect(searchEntries(people, "elodie", ["name"]).map((p) => p.id)).toEqual(["1"]);
    expect(searchEntries(people, "formatrice cotonou", ["role", "city"]).map((p) => p.id)).toEqual(["1", "3"]);
    expect(searchEntries(people, "", ["name"], { group: "Ouémé" }).map((p) => p.id)).toEqual(["2"]);
    expect(searchEntries(people, "", ["name"], { tags: "Paie" }).map((p) => p.id)).toEqual(["1"]);
    expect(searchEntries(people, "comptabilite", ["tags"]).map((p) => p.id)).toEqual(["1"]);
  });

  it("finds match ranges on the original text and merges them", () => {
    expect(matchRanges("Élodie Hounkpè", "hounkpe")).toEqual([[7, 14]]);
    expect(matchRanges("aaaa", "aa a")).toEqual([[0, 4]]);
    expect(matchRanges("Koffi", "")).toEqual([]);
  });

  it("writes RFC 4180 CSV", () => {
    expect(toCsv([["a", "b,c"], ['say "hi"', null], [1, "x\ny"]])).toBe('a,"b,c"\r\n"say ""hi""",\r\n1,"x\ny"');
    expect(toCsv([["a;b", "c"]], ";")).toBe('"a;b";c');
  });

  it("neutralises formulas in CSV cells (CSV injection)", () => {
    expect(toCsv([['=HYPERLINK("http://x","clic")']])).toBe(`"'=HYPERLINK(""http://x"",""clic"")"`);
    expect(toCsv([["-2+3", "+33 6 12", "@SUM(A1)", "\tcmd", "\r=1+1"]])).toBe(`"'-2+3","'+33 6 12","'@SUM(A1)","'\tcmd","'\r=1+1"`);
    // Text that only looks like a negative number is text: neutralised too. Typed numbers stay numbers.
    expect(toCsv([["-12", -12, 3.5, Number.NaN]])).toBe(`"'-12",-12,3.5,`);
    expect(toCsv([["Élodie", "a=b"]])).toBe("Élodie,a=b");
  });

  it("counts facets in first-seen order", () => {
    expect(facetCounts(people, "group")).toEqual([
      { value: "Littoral", count: 2 },
      { value: "Ouémé", count: 1 },
    ]);
    expect(facetCounts(people, "tags").find((t) => t.value === "Paie")?.count).toBe(1);
  });
});

describe("pricing and invoices", () => {
  it("prices units monthly and yearly, with the yearly saving", () => {
    const p = unitPricing({ monthly: 4900, annual: 49000 }, "annual", 3);
    expect(p.unit).toBe(49000);
    expect(p.total).toBe(147000);
    expect(p.savingPerUnit).toBe(9800);
    expect(p.savingTotal).toBe(29400);
    expect(Math.round(p.savingRatio * 100)).toBe(17);
    expect(unitPricing({ monthly: 1000, annual: 12000 }, "monthly", 2).savingPerUnit).toBeNull();
  });

  const lines = [
    { label: "Formation", quantity: 2, unit: 65000, vat: 20 },
    { label: "Supports", quantity: 12, unit: 1500, vat: 5.5 },
    { label: "Déplacement", quantity: 1, unit: 18000, vat: 20 },
  ];

  it("breaks VAT down by rate and totals rate by rate", () => {
    expect(vatBreakdown(lines)).toEqual([
      { rate: 5.5, base: 18000, tax: 990 },
      { rate: 20, base: 148000, tax: 29600 },
    ]);
    expect(invoiceTotals(lines)).toEqual({ net: 166000, vat: 30590, gross: 196590 });
  });

  it("checks SIREN, VAT keys and IBAN", () => {
    expect(luhn("732829320")).toBe(true);
    expect(sirenValid("732 829 320")).toBe(true);
    expect(sirenValid("732829321")).toBe(false);
    expect(frVatValid("FR44732829320")).toBe(true);
    expect(frVatValid("FR45732829320")).toBe(false);
    expect(ibanValid("FR76 3000 6000 0112 3456 7890 189")).toBe(true);
    expect(ibanValid("FR7630006000011234567890188")).toBe(false);
    expect(maskIban("FR7630006000011234567890189")).toBe("FR76 •••• •••• 0189");
  });

  const inv: EInvoice = {
    number: "F-1",
    issuedAt: "2026-12-02",
    dueAt: "2027-01-01",
    seller: { name: "Vendeur", address: "Lyon", siren: "732829320", vatId: "FR44732829320" },
    buyer: { name: "Acheteur", address: "Marseille", vatId: "FR40303265045" },
    lines,
    iban: "FR7630006000011234567890189",
    declared: { net: 166000, vat: 30590, gross: 196590 },
  };

  it("passes every check on a sound invoice and names what fails otherwise", () => {
    expect(einvoiceChecks(inv).every((c) => c.ok)).toBe(true);
    const bad = einvoiceChecks({ ...inv, dueAt: "2026-11-01", declared: { net: 166000, vat: 30590, gross: 196600 }, buyer: { ...inv.buyer, vatId: "FR41303265045" } });
    expect(bad.filter((c) => !c.ok).map((c) => c.id)).toEqual(["totals", "dates", "vat-buyer"]);
    expect(bad.find((c) => c.id === "totals")?.detail).toMatch(/0,10/);
    expect(einvoiceChecks(inv, "en")[0].label).toBe("At least one invoiced line");
  });

  it("writes a CII extract with escaped text and the totals", () => {
    const xml = toCiiXml({ ...inv, lines: [{ label: "A & <B>", quantity: 1, unit: 1000, vat: 20 }] });
    expect(xml).toContain("<ram:Name>A &amp; &lt;B&gt;</ram:Name>");
    expect(xml).toContain("<ram:GrandTotalAmount>12.00</ram:GrandTotalAmount>");
    expect(xml).toContain('<udt:DateTimeString format="102">20261202</udt:DateTimeString>');
  });
});

describe("states", () => {
  const now = new Date("2026-12-18T10:00:00");
  it("works out a document's state from its dates", () => {
    expect(documentState({ filedAt: null }, now).state).toBe("missing");
    expect(documentState({ filedAt: "2025-01-01", expiresAt: null }, now).state).toBe("permanent");
    expect(documentState({ filedAt: "2025-01-01", expiresAt: "2026-12-15" }, now)).toEqual({ state: "expired", daysLeft: -3 });
    expect(documentState({ filedAt: "2025-01-01", expiresAt: "2026-12-31" }, now)).toEqual({ state: "soon", daysLeft: 13 });
    expect(documentState({ filedAt: "2025-01-01", expiresAt: "2027-06-01" }, now).state).toBe("valid");
  });

  it("follows a failed payment's retries to the suspension", () => {
    const s = dunningState(
      [
        { at: "2026-12-21", result: "pending" },
        { at: "2026-12-01", result: "failed" },
        { at: "2026-12-04", result: "failed" },
      ],
      "2026-12-28",
      now,
    );
    expect(s.attempts[0].at).toBe("2026-12-01");
    expect(s.failedCount).toBe(2);
    expect(s.next?.at).toBe("2026-12-21");
    expect(s.daysLeft).toBe(10);
    expect(s.suspended).toBe(false);
    expect(dunningState([{ at: "2026-12-01", result: "paid" }], "2026-12-10", now).paid).toBe(true);
  });

  it("groups events by day, newest first, and names the days", () => {
    const g = groupByDay([
      { id: "a", at: "2026-12-17T09:00:00" },
      { id: "b", at: "2026-12-18T08:00:00" },
      { id: "c", at: "2026-12-18T09:00:00" },
    ]);
    expect(g.map((x) => x.items.map((i) => i.id))).toEqual([["c", "b"], ["a"]]);
    expect(dayLabel("2026-12-18T08:00:00", now)).toBe("Aujourd'hui");
    expect(dayLabel("2026-12-17T08:00:00", now, "en")).toBe("Yesterday");
    expect(dayLabel("2026-12-15T08:00:00", now)).toMatch(/15 décembre/);
  });

  it("reviews a queue with undo and no double decision", () => {
    let s = reviewReducer({ index: 0, decisions: [] }, { type: "decide", id: "a", decision: "keep" });
    s = reviewReducer(s, { type: "decide", id: "a", decision: "discard" });
    expect(s).toEqual({ index: 1, decisions: [{ id: "a", decision: "keep" }] });
    s = reviewReducer(s, { type: "decide", id: "b", decision: "discard" });
    s = reviewReducer(s, { type: "undo" });
    expect(s).toEqual({ index: 1, decisions: [{ id: "a", decision: "keep" }] });
    expect(reviewReducer({ index: 0, decisions: [] }, { type: "undo" })).toEqual({ index: 0, decisions: [] });
  });

  it("knows file kinds and writes sizes", () => {
    expect(fileKind({ name: "a.PDF" })).toBe("pdf");
    expect(fileKind({ name: "x", type: "image/png" })).toBe("image");
    expect(fileKind({ name: "notes.md" })).toBe("text");
    expect(fileKind({ name: "a.zip" })).toBe("other");
    expect(formatBytes(812)).toBe("812 o");
    expect(formatBytes(1_400_000)).toBe("1,4 Mo");
    expect(formatBytes(1_400_000, "en")).toBe("1.4 MB");
  });
});

describe("motion", () => {
  it("drops a ball with shrinking bounces, offsets in order, ending on the floor", () => {
    const f = bounceKeyframes(0.6, 4);
    expect(f[0]).toEqual({ offset: 0, y: 1, squash: 0 });
    expect(f[f.length - 1]).toEqual({ offset: 1, y: 0, squash: 0 });
    for (let i = 1; i < f.length; i++) expect(f[i].offset).toBeGreaterThanOrEqual(f[i - 1].offset);
    const impacts = f.filter((x) => x.squash > 0).map((x) => x.squash);
    expect(impacts.length).toBe(5);
    for (let i = 1; i < impacts.length; i++) expect(impacts[i]).toBeLessThan(impacts[i - 1]);
    // The first bounce peaks at restitution² of the drop.
    expect(Math.max(...f.slice(7, 14).map((x) => x.y))).toBeCloseTo(0.36, 1);
  });

  it("varies the slow zoom from one slide to the next", () => {
    expect(kenBurns(0).origin).not.toBe(kenBurns(1).origin);
    expect(kenBurns(4)).toEqual(kenBurns(0));
    expect(kenBurns(-1)).toEqual(kenBurns(3));
  });

  it("counts up with an eased end", () => {
    expect(countAt(100, 0)).toBe(0);
    expect(countAt(100, 1)).toBe(100);
    expect(countAt(99.95, 1, 2)).toBe(99.95);
    expect(countAt(100, 0.5)).toBeGreaterThan(50);
  });

  it("draws stable code bars and connectors", () => {
    expect(hashBits("AN-0427", 20)).toEqual(hashBits("AN-0427", 20));
    expect(hashBits("AN-0427", 20)).not.toEqual(hashBits("AN-0428", 20));
    expect(edgePoint({ x: 0, y: 0, width: 100, height: 40 }, { x: 300, y: 20 })).toEqual({ x: 100, y: 20 });
    expect(edgePoint({ x: 0, y: 0, width: 100, height: 40 }, { x: 50, y: 200 })).toEqual({ x: 50, y: 40 });
    expect(connectorPath({ x: 0, y: 0 }, { x: 100, y: 50 }, 0.5)).toBe("M0 0C50 0 50 50 100 50");
    expect(connectorPath({ x: 0, y: 0 }, { x: 10, y: 100 }, 0.5)).toBe("M0 0C0 50 10 50 10 100");
  });
});
