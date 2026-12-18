import { describe, expect, it } from "vitest";
import {
  type ImportField,
  assignColumn,
  buildRecords,
  detectDelimiter,
  mappingIssues,
  parseCsv,
  parseDate,
  parseNumber,
  suggestMapping,
  validateRows,
} from "../csv";

const fields: ImportField[] = [
  { id: "name", label: "Nom", required: true, aliases: ["contact", "full name"] },
  { id: "email", label: "E-mail", type: "email", required: true, aliases: ["courriel", "mail"] },
  { id: "company", label: "Entreprise", aliases: ["société", "organisation"] },
  { id: "amount", label: "Montant", type: "number" },
  { id: "closes", label: "Clôture", type: "date" },
  { id: "stage", label: "Étape", type: "select", options: ["Piste", "Gagné", "Perdu"] },
];

describe("parseCsv", () => {
  it("parses quotes, escaped quotes, embedded delimiters and line breaks", () => {
    const text = 'name,note\n"Agbo, Yao","Il a dit ""oui""\nhier"\nAwa,simple\n';
    const { headers, rows } = parseCsv(text);
    expect(headers).toEqual(["name", "note"]);
    expect(rows).toEqual([
      ["Agbo, Yao", 'Il a dit "oui"\nhier'],
      ["Awa", "simple"],
    ]);
  });

  it("detects the semicolon of French exports, drops the BOM and blank lines, pads short rows", () => {
    const text = "﻿Nom;Courriel;Montant\r\nAwa;awa@ex.bj;1 200,50\r\n\r\nKofi;kofi@ex.gh\r\n";
    const res = parseCsv(text);
    expect(res.delimiter).toBe(";");
    expect(res.headers).toEqual(["Nom", "Courriel", "Montant"]);
    expect(res.rows).toEqual([
      ["Awa", "awa@ex.bj", "1 200,50"],
      ["Kofi", "kofi@ex.gh", ""],
    ]);
  });

  it("detects tabs and returns nothing for an empty file", () => {
    expect(detectDelimiter("a\tb\tc\n1\t2\t3")).toBe("\t");
    expect(parseCsv("\n\n")).toEqual({ headers: [], rows: [], delimiter: "," });
  });
});

describe("suggestMapping", () => {
  it("matches exact names, aliases and partial headers, accents and case ignored", () => {
    const { mapping, suggestions } = suggestMapping(["NOM", "Courriel", "Société cliente", "Notes", "montant"], fields);
    expect(mapping).toEqual({ 0: "name", 1: "email", 2: "company", 3: null, 4: "amount" });
    expect(suggestions[0]).toEqual({ field: "name", match: "exact" });
    expect(suggestions[1]).toEqual({ field: "email", match: "alias" });
    expect(suggestions[2]).toEqual({ field: "company", match: "contains" });
    expect(suggestions[3]).toBeNull();
  });

  it("proposes a field once, to its best column", () => {
    const { mapping } = suggestMapping(["Mail perso", "E-mail"], fields);
    expect(mapping).toEqual({ 0: null, 1: "email" });
  });
});

describe("assignColumn and mappingIssues", () => {
  it("moves a field held by another column", () => {
    const next = assignColumn({ 0: "name", 1: "email", 2: null }, 2, "email");
    expect(next).toEqual({ 0: "name", 1: null, 2: "email" });
  });

  it("reports missing required fields and unmapped columns", () => {
    const issues = mappingIssues(3, fields, { 0: "name", 1: null, 2: "company" });
    expect(issues.missingRequired.map((f) => f.id)).toEqual(["email"]);
    expect(issues.unmapped).toEqual([1]);
    expect(issues.mappedCount).toBe(2);
    expect(issues.ready).toBe(false);
    expect(mappingIssues(3, fields, { 0: "name", 1: "email", 2: null }).ready).toBe(true);
  });
});

describe("validation", () => {
  const rows = [
    ["Awa Diallo", "awa@exemple.bj", "1 200,50", "31/12/2026", "piste"],
    ["", "pas-un-mail", "douze", "2026-02-30", "Signé"],
    ["Kofi", "kofi@exemple.gh", "", "", ""],
  ];
  const mapping = { 0: "name", 1: "email", 2: "amount", 3: "closes", 4: "stage" };

  it("reports each wrong cell with its spreadsheet line", () => {
    const errors = validateRows(rows, mapping, fields);
    expect(errors.map((e) => [e.line, e.field, e.message])).toEqual([
      [3, "name", "Valeur requise"],
      [3, "email", "E-mail invalide"],
      [3, "amount", "Nombre illisible"],
      [3, "closes", "Date illisible"],
      [3, "stage", "Valeur inconnue"],
    ]);
  });

  it("builds typed records and skips invalid rows on request", () => {
    expect(buildRecords(rows, mapping, fields, { skipInvalid: true })).toEqual([
      { name: "Awa Diallo", email: "awa@exemple.bj", amount: 1200.5, closes: "2026-12-31", stage: "piste" },
      { name: "Kofi", email: "kofi@exemple.gh", amount: null, closes: null, stage: null },
    ]);
    expect(buildRecords(rows, mapping, fields)).toHaveLength(3);
  });

  it("reads numbers and dates written the French or English way", () => {
    expect(parseNumber("1 234,5")).toBe(1234.5);
    expect(parseNumber("1.234,5")).toBe(1234.5);
    expect(parseNumber("1,234.5")).toBe(1234.5);
    expect(parseNumber("12 €")).toBe(12);
    expect(parseNumber("abc")).toBeNull();
    expect(parseDate("2026-12-03")).toBe("2026-12-03");
    expect(parseDate("3/12/2026")).toBe("2026-12-03");
    expect(parseDate("2026-02-30")).toBeNull();
  });
});
