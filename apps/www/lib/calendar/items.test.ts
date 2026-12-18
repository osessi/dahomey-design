import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../registry-calendar.json";
import { CAL_COUNT, CAL_ITEMS, CAL_SECTIONS } from "./items";

describe("calendar items", () => {
  it("lists exactly the items of registry-calendar.json", () => {
    expect(CAL_ITEMS.map((i) => i.slug).sort()).toEqual(registry.items.map((i) => i.name).sort());
    expect(CAL_COUNT).toBe(registry.items.length);
  });

  it("ships files that exist, into components/dahomey/calendar, with the date libraries", () => {
    for (const item of registry.items) {
      expect(item.dependencies).toEqual(expect.arrayContaining(["date-fns", "@date-fns/tz"]));
      for (const f of item.files) {
        expect(existsSync(f.path), f.path).toBe(true);
        expect(f.target).toBe(`@components/dahomey/calendar/${f.path.split("/").pop()}`);
      }
    }
  });

  it("puts every item in a section, with docs", () => {
    for (const item of CAL_ITEMS) {
      expect(CAL_SECTIONS.map((s) => s.id)).toContain(item.section);
      expect(item.a11y.length).toBeGreaterThan(1);
      expect(item.api.length).toBeGreaterThan(2);
      expect(item.usage).toContain(`@/components/dahomey/calendar/`);
    }
  });

  it("names no registry item twice across registry files", async () => {
    const main = (await import("../../registry.json")).default.items.map((i: { name: string }) => i.name);
    for (const item of registry.items) expect(main).not.toContain(item.name);
  });
});
