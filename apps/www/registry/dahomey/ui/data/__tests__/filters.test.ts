import { describe, expect, it } from "vitest";
import {
  type FilterCondition,
  type FilterField,
  type FilterGroup,
  OPERATORS,
  addToGroup,
  applyFilters,
  countActive,
  createGroup,
  describeValue,
  isActive,
  normalizeText,
  operatorLabel,
  updateNode,
  valueForOperator,
} from "../filters";

type Deal = { name: string; amount: number | null; stage: string; tags: string[]; closes: string | null; won: boolean };

const rows: Deal[] = [
  { name: "Éloïse Agbodjan", amount: 1200, stage: "lead", tags: ["b2b", "export"], closes: "2026-12-10", won: false },
  { name: "Kofi Mensah", amount: 5400, stage: "won", tags: ["b2b"], closes: "2026-11-02", won: true },
  { name: "Awa Diallo", amount: null, stage: "lost", tags: [], closes: null, won: false },
  { name: "Yao Kponou", amount: 800, stage: "lead", tags: ["export"], closes: "2027-01-15", won: false },
];

const fields: FilterField<Deal>[] = [
  { id: "name", label: "Nom", type: "text" },
  { id: "amount", label: "Montant", type: "number" },
  { id: "stage", label: "Étape", type: "select", options: [{ value: "lead", label: "Piste" }, { value: "won", label: "Gagné" }, { value: "lost", label: "Perdu" }] },
  { id: "tags", label: "Tags", type: "multi" },
  { id: "closes", label: "Clôture", type: "date" },
  { id: "won", label: "Signé", type: "boolean" },
];

const c = (field: string, op: FilterCondition["op"], value?: unknown): FilterCondition => ({ kind: "condition", id: `${field}-${op}`, field, op, value });
const names = (list: Deal[]) => list.map((r) => r.name.split(" ")[0]);

describe("normalizeText", () => {
  it("ignores case, accents and extra spaces", () => {
    expect(normalizeText("  Éloïse   AGBODJAN ")).toBe("eloise agbodjan");
  });
});

describe("text operators", () => {
  it("contains is accent-insensitive", () => {
    expect(names(applyFilters(rows, [c("name", "contains", "eloi")], fields))).toEqual(["Éloïse"]);
  });
  it("not_contains, is, starts_with", () => {
    expect(names(applyFilters(rows, [c("name", "not_contains", "k")], fields))).toEqual(["Éloïse", "Awa"]);
    expect(names(applyFilters(rows, [c("name", "is", "kofi mensah")], fields))).toEqual(["Kofi"]);
    expect(names(applyFilters(rows, [c("name", "starts_with", "ya")], fields))).toEqual(["Yao"]);
  });
});

describe("number operators", () => {
  it("compares and handles empty values", () => {
    expect(names(applyFilters(rows, [c("amount", "gt", 1000)], fields))).toEqual(["Éloïse", "Kofi"]);
    expect(names(applyFilters(rows, [c("amount", "lte", "800")], fields))).toEqual(["Yao"]);
    expect(names(applyFilters(rows, [c("amount", "between", [900, 6000])], fields))).toEqual(["Éloïse", "Kofi"]);
    expect(names(applyFilters(rows, [c("amount", "between", ["", 1000])], fields))).toEqual(["Yao"]);
    expect(names(applyFilters(rows, [c("amount", "empty")], fields))).toEqual(["Awa"]);
    expect(names(applyFilters(rows, [c("amount", "neq", 800)], fields))).toEqual(["Éloïse", "Kofi", "Awa"]);
  });
  it("reads French decimals", () => {
    expect(names(applyFilters(rows, [c("amount", "gte", "1199,5")], fields))).toEqual(["Éloïse", "Kofi"]);
  });
});

describe("date operators", () => {
  it("before, after, on, between", () => {
    expect(names(applyFilters(rows, [c("closes", "before", "2026-12-01")], fields))).toEqual(["Kofi"]);
    expect(names(applyFilters(rows, [c("closes", "after", "2026-12-10")], fields))).toEqual(["Yao"]);
    expect(names(applyFilters(rows, [c("closes", "on", "2026-12-10")], fields))).toEqual(["Éloïse"]);
    expect(names(applyFilters(rows, [c("closes", "between", ["2026-11-01", "2026-12-31"])], fields))).toEqual(["Éloïse", "Kofi"]);
  });
});

describe("select, multi and boolean operators", () => {
  it("any_of, none_of on a select", () => {
    expect(names(applyFilters(rows, [c("stage", "any_of", ["won", "lost"])], fields))).toEqual(["Kofi", "Awa"]);
    expect(names(applyFilters(rows, [c("stage", "none_of", ["lead"])], fields))).toEqual(["Kofi", "Awa"]);
  });
  it("all_of on a multi", () => {
    expect(names(applyFilters(rows, [c("tags", "all_of", ["b2b", "export"])], fields))).toEqual(["Éloïse"]);
    expect(names(applyFilters(rows, [c("tags", "any_of", ["export"])], fields))).toEqual(["Éloïse", "Yao"]);
    expect(names(applyFilters(rows, [c("tags", "empty")], fields))).toEqual(["Awa"]);
  });
  it("boolean", () => {
    expect(names(applyFilters(rows, [c("won", "is_true")], fields))).toEqual(["Kofi"]);
    expect(names(applyFilters(rows, [c("won", "is_false")], fields))).toHaveLength(3);
  });
});

describe("groups", () => {
  it("joins with AND and OR, nested", () => {
    const tree: FilterGroup = {
      kind: "group",
      id: "root",
      combinator: "and",
      children: [
        c("stage", "any_of", ["lead", "won"]),
        { kind: "group", id: "g", combinator: "or", children: [c("amount", "gt", 5000), c("tags", "any_of", ["export"])] },
      ],
    };
    expect(names(applyFilters(rows, tree, fields))).toEqual(["Éloïse", "Kofi", "Yao"]);
    expect(names(applyFilters(rows, { ...tree, combinator: "or" }, fields))).toEqual(["Éloïse", "Kofi", "Yao"]);
    const strict: FilterGroup = { ...tree, children: [c("stage", "any_of", ["lead"]), { kind: "group", id: "g", combinator: "and", children: [c("tags", "any_of", ["export"]), c("amount", "lt", 1000)] }] };
    expect(names(applyFilters(rows, strict, fields))).toEqual(["Yao"]);
  });
  it("ignores incomplete conditions instead of matching nothing", () => {
    expect(isActive(c("name", "contains", ""))).toBe(false);
    expect(applyFilters(rows, [c("name", "contains", ""), c("stage", "any_of", [])], fields)).toHaveLength(4);
    expect(applyFilters(rows, { kind: "group", id: "r", combinator: "or", children: [c("name", "contains", "")] }, fields)).toHaveLength(4);
    expect(countActive([c("name", "contains", ""), c("won", "is_true")])).toBe(1);
  });
  it("keeps the input order and does not mutate it", () => {
    const copy = rows.slice();
    applyFilters(rows, [c("amount", "gt", 0)], fields);
    expect(rows).toEqual(copy);
  });
});

describe("tree editing", () => {
  it("adds to a nested group, updates and removes; an emptied sub-group goes away", () => {
    let root = createGroup("and");
    const sub = createGroup("or");
    root = addToGroup(root, sub);
    root = addToGroup(root, c("name", "contains", "a"), sub.id);
    expect((root.children[0] as FilterGroup).children).toHaveLength(1);
    root = updateNode(root, "name-contains", c("name", "is", "Awa"));
    expect(((root.children[0] as FilterGroup).children[0] as FilterCondition).op).toBe("is");
    root = updateNode(root, "name-is", null);
    expect(root.children).toHaveLength(0);
  });
  it("keeps or clears the value when the operator changes", () => {
    expect(valueForOperator(c("amount", "gt", 5), "lt")).toBe(5);
    expect(valueForOperator(c("amount", "gt", 5), "between")).toEqual([5, ""]);
    expect(valueForOperator(c("amount", "between", [1, 2]), "gt")).toBeUndefined();
    expect(valueForOperator(c("amount", "gt", 5), "empty")).toBeUndefined();
  });
});

describe("labels", () => {
  it("offers a default operator per type and reads chips in French", () => {
    for (const ops of Object.values(OPERATORS)) expect(ops.length).toBeGreaterThan(1);
    expect(operatorLabel("any_of", "fr", 2)).toBe("est l'un de");
    expect(describeValue(c("stage", "any_of", ["won", "lost"]), fields[2] as FilterField<unknown>)).toBe("Gagné, Perdu");
    expect(describeValue(c("stage", "any_of", ["won", "lost", "lead"]), fields[2] as FilterField<unknown>)).toBe("3 valeurs");
    expect(describeValue(c("amount", "between", [10, ""]), fields[1] as FilterField<unknown>)).toBe("10 – …");
  });
});
