import { describe, expect, it } from "vitest";
import registry from "../../registry-diagrams.json";
import { formatCount, layoutDiagram, nodeSize, stacks, type DiagramLayout } from "@/registry/dahomey/ui/diagrams/geometry";
import { PRESETS } from "./catalogue";
import { DIAGRAM_COUNT } from "./count";
import { parseDiagram, usedIcons } from "./export";
import { DIAGRAM_META } from "./meta";

type Rect = { x0: number; y0: number; x1: number; y1: number; id: string };
const overlap = (a: Rect, b: Rect, gap = 0) => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap;
const nodeRects = (l: DiagramLayout): Rect[] =>
  l.nodes.map((n) => ({ id: n.id, x0: n.x - n.w / 2, y0: n.y - n.h / 2, x1: n.x + n.w / 2, y1: n.y + n.h / 2 }));
const labelRects = (l: DiagramLayout): Rect[] =>
  l.edges.flatMap((e) => {
    if (!e.label) return [];
    const w = e.label.length * 5.6 + 14;
    return [{ id: `edge ${e.index} « ${e.label} »`, x0: e.mid[0] - w / 2, y0: e.mid[1] - 9, x1: e.mid[0] + w / 2, y1: e.mid[1] + 9 }];
  });

describe("ready-made diagrams", () => {
  it("are counted, listed and registered alike", () => {
    expect(DIAGRAM_COUNT).toBe(PRESETS.length);
    expect(DIAGRAM_META.map((m) => m.slug)).toEqual(PRESETS.map((p) => p.slug));
    expect(registry.items.map((i) => i.name)).toEqual(["diagram", ...PRESETS.map((p) => `diagram-${p.slug}`)]);
    expect(new Set(PRESETS.map((p) => p.slug)).size).toBe(PRESETS.length);
  });

  for (const p of PRESETS) {
    describe(p.slug, () => {
      it("is valid data, with every icon it names", () => {
        const parsed = parseDiagram(JSON.stringify(p.data), Object.keys(p.icons));
        expect(parsed.ok ? "" : parsed.error).toBe("");
        expect(usedIcons(p.data)).toEqual(Object.keys(p.icons).sort());
        expect(Object.entries(p.icons).filter(([, icon]) => !icon).map(([name]) => name)).toEqual([]);
      });

      for (const mode of ["wide", "tall"] as const) {
        if (mode === "tall" && !stacks(p.data)) continue;
        it(`has no overlapping nodes or labels in the ${mode} layout`, () => {
          const l = layoutDiagram(p.data, mode);
          const nodes = nodeRects(l);
          const clashes: string[] = [];
          nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => overlap(a, b, 6) && clashes.push(`${a.id} / ${b.id}`)));
          const labels = labelRects(l);
          labels.forEach((a) => nodes.forEach((b) => overlap(a, b, 2) && clashes.push(`${a.id} / ${b.id}`)));
          labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => overlap(a, b) && clashes.push(`${a.id} / ${b.id}`)));
          expect(clashes).toEqual([]);
        });
      }

      it("fits each box's text inside it", () => {
        const tight = p.data.nodes.flatMap((n) => {
          const kind = n.kind ?? "box";
          if (kind === "circle" || kind === "icon") return [];
          const [w] = nodeSize(n);
          const second = n.count ? formatCount(n.count, n.count.to) : kind === "box" ? (n.sub ?? "") : "";
          const label = n.label.length * (kind === "pill" ? 6.6 : 7.1);
          const need = (n.icon ? (kind === "pill" ? 32 : 46) : 14) + Math.max(label, second.length * 6) + (n.icon ? 12 : 14);
          return need > w ? [`FIT ${p.slug} ${n.id} ${Math.ceil(need)} ${w}`] : [];
        });
        expect(tight).toEqual([]);
      });

      it("stays readable on a phone", () => {
        // Rendered about 360px wide: the viewBox may not be much wider, or the text gets too small.
        const l = layoutDiagram(p.data, stacks(p.data) ? "tall" : "wide");
        expect(l.viewBox[2]).toBeLessThanOrEqual(stacks(p.data) ? 470 : 560);
      });
    });
  }
});
