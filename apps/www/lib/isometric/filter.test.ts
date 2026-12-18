import { describe, expect, it } from "vitest";
import { FIGURES } from "./catalogue";
import { installCommand, usageSnippet } from "./export";
import { categoryCounts, filterFigures, matches } from "./filter";

describe("isometric filters", () => {
  it("counts each non-empty category, and the counts add up", () => {
    const counts = categoryCounts(FIGURES, "all");
    expect(counts.reduce((n, c) => n + c.count, 0)).toBe(FIGURES.length);
    expect(counts.every((c) => c.count > 0)).toBe(true);
    expect(counts.find((c) => c.category === "afrique")!.count).toBeGreaterThanOrEqual(5);
  });

  it("filters by category, access and search, accents ignored", () => {
    expect(filterFigures(FIGURES, { category: "afrique", access: "all", query: "" }).every((f) => f.category === "afrique")).toBe(true);
    expect(filterFigures(FIGURES, { category: "all", access: "pro", query: "" })).toHaveLength(0);
    expect(filterFigures(FIGURES, { category: "all", access: "free", query: "" })).toHaveLength(FIGURES.length);
    expect(filterFigures(FIGURES, { category: "all", access: "all", query: "ganvie pilotis" }).map((f) => f.slug)).toEqual(["ganvie-house"]);
    expect(matches(FIGURES[0], "")).toBe(true);
  });

  it("gives the install command and the usage of a figure", () => {
    const fig = { slug: "server-rack" };
    expect(installCommand(fig)).toBe("pnpm dlx shadcn@latest add @dahomey/iso-server-rack");
    expect(usageSnippet(fig)).toContain('import serverRack from "@/components/dahomey/isometric/figures/server-rack"');
  });
});
