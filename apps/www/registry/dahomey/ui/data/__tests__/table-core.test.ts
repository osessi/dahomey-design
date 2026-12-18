// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { createMatcher, formatShortcut, matchesCombo, parseShortcut } from "../hotkeys";
import { clampWidth, compareValues, moveColumn, nextSort, sortRows } from "../table-core";

type Row = { name: string; amount: number | null; at: Date | null; ref: string };
const rows: Row[] = [
  { name: "Zoé", amount: 10, at: new Date(2026, 0, 3), ref: "A10" },
  { name: "éloïse", amount: null, at: null, ref: "A9" },
  { name: "Ama", amount: 300, at: new Date(2025, 5, 1), ref: "A2" },
  { name: "Éric", amount: 10, at: new Date(2026, 4, 1), ref: "" },
];
const read = (r: Row, id: string) => r[id as keyof Row];
const by = (rules: { id: string; desc: boolean }[]) => sortRows(rows, rules, read).map((r) => r.name);

describe("sortRows", () => {
  it("sorts text in reading order, accents and case ignored", () => {
    expect(by([{ id: "name", desc: false }])).toEqual(["Ama", "éloïse", "Éric", "Zoé"]);
  });
  it("sorts numbers inside text naturally", () => {
    expect(sortRows(rows, [{ id: "ref", desc: false }], read).map((r) => r.ref)).toEqual(["A2", "A9", "A10", ""]);
  });
  it("keeps blanks last in both directions", () => {
    expect(by([{ id: "amount", desc: false }])).toEqual(["Zoé", "Éric", "Ama", "éloïse"]);
    expect(by([{ id: "amount", desc: true }])).toEqual(["Ama", "Zoé", "Éric", "éloïse"]);
    expect(by([{ id: "at", desc: true }])).toEqual(["Éric", "Zoé", "Ama", "éloïse"]);
  });
  it("applies several rules, the first one winning, and is stable", () => {
    expect(by([{ id: "amount", desc: false }, { id: "name", desc: true }])).toEqual(["Zoé", "Éric", "Ama", "éloïse"]);
    expect(by([])).toEqual(rows.map((r) => r.name));
  });
  it("compares numbers by value and booleans", () => {
    expect(compareValues(9, 10)).toBeLessThan(0);
    expect(compareValues(true, false)).toBeGreaterThan(0);
  });
});

describe("nextSort", () => {
  it("cycles ascending, descending, none", () => {
    let s = nextSort([], "name");
    expect(s).toEqual([{ id: "name", desc: false }]);
    s = nextSort(s, "name");
    expect(s).toEqual([{ id: "name", desc: true }]);
    expect(nextSort(s, "name")).toEqual([]);
  });
  it("adds a rule with shift, replaces it otherwise", () => {
    const s = [{ id: "name", desc: false }];
    expect(nextSort(s, "amount", true)).toEqual([{ id: "name", desc: false }, { id: "amount", desc: false }]);
    expect(nextSort(s, "amount")).toEqual([{ id: "amount", desc: false }]);
  });
});

describe("moveColumn", () => {
  const order = ["select", "name", "amount", "at", "ref"];
  it("moves by delta and before another column, never past a pinned one", () => {
    expect(moveColumn(order, "at", -1, ["select"])).toEqual(["select", "name", "at", "amount", "ref"]);
    expect(moveColumn(order, "name", { before: "ref" }, ["select"])).toEqual(["select", "amount", "at", "name", "ref"]);
    expect(moveColumn(order, "amount", -5, ["select"])).toEqual(["select", "amount", "name", "at", "ref"]);
    expect(moveColumn(order, "select", 2, ["select"])).toEqual(order);
  });
  it("clamps widths", () => {
    expect(clampWidth(20)).toBe(64);
    expect(clampWidth(900.4)).toBe(640);
  });
});

describe("hotkeys", () => {
  const ev = (key: string, mods: Partial<KeyboardEvent> = {}) => ({ key, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target: null, timeStamp: 0, ...mods }) as unknown as KeyboardEvent;

  it("parses combos and sequences", () => {
    expect(parseShortcut("mod+shift+P")).toEqual([{ key: "p", mod: true, shift: true, alt: false, ctrl: false }]);
    expect(parseShortcut("g i").map((c) => c.key)).toEqual(["g", "i"]);
  });
  it("matches mod as ⌘ on Apple and Ctrl elsewhere, and ? with or without Shift", () => {
    const [k] = parseShortcut("mod+k");
    expect(matchesCombo(ev("k", { metaKey: true }), k, true)).toBe(true);
    expect(matchesCombo(ev("k", { ctrlKey: true }), k, true)).toBe(false);
    expect(matchesCombo(ev("k", { ctrlKey: true }), k, false)).toBe(true);
    const [q] = parseShortcut("?");
    expect(matchesCombo(ev("?", { shiftKey: true }), q, true)).toBe(true);
    expect(matchesCombo(ev("k", { metaKey: true }), parseShortcut("k")[0], true)).toBe(false);
  });
  it("formats for the platform", () => {
    expect(formatShortcut("mod+k", true)).toEqual([["⌘", "K"]]);
    expect(formatShortcut("mod+shift+enter", false)).toEqual([["Ctrl", "Maj", "↵"]]);
    expect(formatShortcut("g i", true)).toEqual([["G"], ["I"]]);
  });
  it("runs sequences and ignores single keys while typing", () => {
    const run = vi.fn();
    const plain = vi.fn();
    const match = createMatcher(
      [
        { keys: "g i", run },
        { keys: "c", run: plain },
      ],
      { apple: true },
    );
    match(ev("g", { timeStamp: 10 }));
    expect(match(ev("i", { timeStamp: 20 }))).toBe(true);
    expect(run).toHaveBeenCalledTimes(1);
    // Too slow: the sequence resets.
    match(ev("g", { timeStamp: 100 }));
    expect(match(ev("i", { timeStamp: 5000 }))).toBe(false);
    const input = document.createElement("input");
    expect(match(ev("c", { timeStamp: 6000, target: input }))).toBe(false);
    expect(plain).not.toHaveBeenCalled();
  });
});
