import { describe, expect, it } from "vitest";
import {
  controlProgress,
  csvCell,
  filterControls,
  filterSubprocessors,
  frameworkSummary,
  groupBySection,
  isEmail,
  safeHref,
  soaIssues,
  soaSummary,
  soaToCsv,
  toggleReason,
  updateSoaEntry,
  type Control,
  type SoaEntry,
} from "../compliance-core";

const c = (id: string, states: Control["measures"][number]["state"][], section?: string, title = id): Control => ({
  id,
  ref: id,
  title,
  section,
  measures: states.map((state, i) => ({ id: `${id}-${i}`, name: `Mesure ${id}-${i}`, state })),
});

describe("controls", () => {
  it("reads a control's state from its measures, leaving not-applicable ones out", () => {
    expect(controlProgress(c("a", []))).toMatchObject({ state: "no-measure", total: 0, ratio: 0 });
    expect(controlProgress(c("a", ["not-started", "not-started"]))).toMatchObject({ state: "not-started", done: 0, total: 2 });
    expect(controlProgress(c("a", ["implemented", "in-progress"]))).toMatchObject({ state: "in-progress", done: 1, total: 2, ratio: 0.5 });
    expect(controlProgress(c("a", ["implemented", "not-applicable"]))).toMatchObject({ state: "implemented", done: 1, total: 1, ratio: 1 });
  });

  it("sums a framework", () => {
    const s = frameworkSummary({ controls: [c("a", ["implemented"]), c("b", ["in-progress", "implemented"]), c("c", [])] });
    expect(s).toMatchObject({ controls: 3, implemented: 1, "in-progress": 1, "no-measure": 1, measures: 3, implementedMeasures: 2 });
    expect(s.ratio).toBeCloseTo(2 / 3);
  });

  it("filters by state and by a search that ignores case and accents, measures included", () => {
    const list = [c("5.1", ["implemented"], "Org", "Politiques de sécurité"), c("8.13", ["not-started"], "Tech", "Sauvegarde")];
    expect(filterControls(list, { query: "SECURITE" }).map((x) => x.id)).toEqual(["5.1"]);
    expect(filterControls(list, { query: "mesure 8.13" }).map((x) => x.id)).toEqual(["8.13"]);
    expect(filterControls(list, { state: "implemented" }).map((x) => x.id)).toEqual(["5.1"]);
    expect(groupBySection(list).map((g) => g.section)).toEqual(["Org", "Tech"]);
  });
});

describe("statement of applicability", () => {
  const base: SoaEntry = { id: "a", ref: "5.1", title: "Politiques", applicable: true, reasons: ["risk"], maturity: "managed" };

  it("says what an entry lacks", () => {
    expect(soaIssues(base)).toEqual([]);
    expect(soaIssues({ ...base, applicable: null })).toEqual(["undecided"]);
    expect(soaIssues({ ...base, reasons: [] })).toEqual(["missing-reason"]);
    expect(soaIssues({ ...base, applicable: false, justification: "  " })).toEqual(["missing-justification"]);
    expect(soaIssues({ ...base, applicable: false, justification: "Aucun local." })).toEqual([]);
  });

  it("counts, and is ready only when nothing is missing", () => {
    const s = soaSummary([base, { ...base, id: "b", applicable: false }, { ...base, id: "c", applicable: null, maturity: "none" }]);
    expect(s).toMatchObject({ total: 3, applicable: 1, excluded: 1, undecided: 1, issues: 2, implemented: 1, ready: false });
    expect(soaSummary([base]).ready).toBe(true);
    expect(soaSummary([]).ready).toBe(false);
  });

  it("clears the reasons of an excluded control and keeps reasons in a stable order", () => {
    expect(updateSoaEntry([base], "a", { applicable: false })[0].reasons).toEqual([]);
    expect(toggleReason(["risk"], "regulatory")).toEqual(["regulatory", "risk"]);
    expect(toggleReason(["regulatory", "risk"], "risk")).toEqual(["regulatory"]);
  });

  it("exports CSV that a spreadsheet cannot run as a formula", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvCell("a;b")).toBe('"a;b"');
    expect(csvCell(-3)).toBe("-3");
    const csv = soaToCsv([{ ...base, justification: "=1+1" }], {
      columns: ["Réf.", "Contrôle", "Chapitre", "Applicable", "Raisons", "Maturité", "Justification"],
      yes: "Oui",
      no: "Non",
      undecided: "À décider",
      reasons: { regulatory: "Réglementaire", contractual: "Contractuelle", "best-practice": "Bonne pratique", risk: "Risques" },
      maturity: { none: "Aucune", initial: "Initiale", managed: "Gérée", defined: "Définie", quantitative: "Mesurée", optimizing: "Optimisée" },
    });
    expect(csv.startsWith("﻿Réf.;")).toBe(true);
    expect(csv).toContain("5.1;Politiques;;Oui;Risques;Gérée;'=1+1\r\n");
  });
});

describe("trust centre helpers", () => {
  it("keeps only http(s) and same-site links", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref("data:text/html,x")).toBeUndefined();
    expect(safeHref("//evil.example/x")).toBeUndefined();
    expect(safeHref("/docs/a.pdf")).toBe("/docs/a.pdf");
    expect(safeHref("https://example.com/a")).toBe("https://example.com/a");
  });

  it("checks emails and searches subprocessors", () => {
    expect(isEmail("afi@atelier.example")).toBe(true);
    expect(isEmail("afi@atelier")).toBe(false);
    expect(isEmail("a b@x.fr")).toBe(false);
    const list = [{ id: "1", name: "Hébergeur", purpose: "Serveurs", location: "France" }];
    expect(filterSubprocessors(list, "hebergeur")).toHaveLength(1);
    expect(filterSubprocessors(list, "irlande")).toHaveLength(0);
  });
});
