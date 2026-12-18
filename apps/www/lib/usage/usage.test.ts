import * as lucide from "lucide-react";
import { describe, expect, it } from "vitest";
import { USAGE_ICONS } from "@/components/site/usage-icons";
import { classifyAll } from "../../../../scripts/import-registry/usage/classify.mjs";
import { firstPartyEntries } from "./first-party";
import { usageNav, usagePage, usagePages } from "./server";
import { SECTIONS, SUBS, UNIVERSES } from "./taxonomy";

type Filed = { source: string; slug: string; sub: string; how: string };

describe("usage tree", () => {
  it("has stable unique ids and slugs", () => {
    const ids = [...UNIVERSES.map((u) => u.id), ...SECTIONS.map((s) => s.id), ...SUBS.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const section of SECTIONS) {
      expect(UNIVERSES.some((u) => u.id === section.universe), section.id).toBe(true);
      expect(new Set(section.subs.map((s) => s.slug)).size).toBe(section.subs.length);
    }
    expect(new Set(SECTIONS.map((s) => s.slug)).size).toBe(SECTIONS.length);
  });

  it("gives every sidebar entry its own lucide icon: universes, sub-sections and sources", () => {
    const nav = usageNav();
    const entries = [
      ["switcher Tout", "LayoutList"],
      [`switcher ${nav.sources.id}`, nav.sources.icon],
      ...nav.universes.map((u) => [`universe ${u.id}`, u.icon]),
      ...SUBS.map((s) => [`sub ${s.id}`, s.icon]),
      ...nav.sources.rows.map((r) => [`source ${r.id}`, r.icon]),
    ] as const;
    for (const [entry, icon] of entries) {
      expect(icon in lucide, `${entry}: ${icon} is not a lucide icon`).toBe(true);
      expect(USAGE_ICONS[icon], `${entry}: ${icon} missing from components/site/usage-icons.ts`).toBeDefined();
    }
    const byIcon = new Map<string, string[]>();
    for (const [entry, icon] of entries) byIcon.set(icon, [...(byIcon.get(icon) ?? []), entry]);
    expect([...byIcon].filter(([, names]) => names.length > 1).map(([icon, names]) => `${icon}: ${names.join(", ")}`)).toEqual([]);
  });
});

describe("filing by usage", () => {
  it("files every imported item, and the `usage` fields in meta.json are up to date", () => {
    const { results, metas } = classifyAll() as { results: Filed[]; metas: { path: string; text: string; next: string }[] };
    expect(results.length).toBeGreaterThan(3000);
    expect(metas.filter((m) => m.text !== m.next).map((m) => m.path)).toEqual([]);
  });

  it("files every first-party item into a known sub-section", () => {
    const ids = new Set(SUBS.map((s) => s.id));
    for (const e of firstPartyEntries()) expect(ids.has(e.sub), `${e.collection} ${e.slug} → ${e.sub}`).toBe(true);
  });

  it("counts real items, with no empty generated page", async () => {
    const nav = usageNav();
    const counted = new Map(nav.sections.flatMap((s) => s.subs.map((x) => [x.id, x.count])));
    for (const { section, sub } of usagePages()) {
      const page = await usagePage(section, sub);
      expect(page, `${section}/${sub}`).not.toBeNull();
      const shown = page!.meta.items.length + page!.house.length + (page!.library?.count ?? 0);
      expect(shown, `${section}/${sub}`).toBeGreaterThan(0);
      const id = SUBS.find((s) => s.section.slug === section && s.slug === sub)!.id;
      expect(counted.get(id), id).toBe(shown);
    }
    expect(nav.total).toBe(nav.universes.filter((u) => u.id !== "ressources").reduce((n, u) => n + u.count, 0));
  });
});
