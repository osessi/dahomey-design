import { describe, expect, it } from "vitest";
import {
  anchor,
  autoSides,
  bezierAt,
  cellCentre,
  describeSteps,
  edgePath,
  layoutDiagram,
  neighbourhood,
  clampView,
  countAt,
  formatCount,
  scenarioOf,
  stepEdges,
  stepStates,
  zoomViewBox,
  nodeSize,
  orthogonalPoints,
  pointAlong,
  ranks,
  roundedPath,
  simplify,
  transposeSide,
  type DiagramData,
  type PlacedNode,
} from "./geometry";

const box = (x: number, y: number, w = 100, h = 40): PlacedNode => ({ id: `${x}-${y}`, label: "", at: [0, 0], kind: "box", x, y, w, h });
const circle = (x: number, y: number, size = 64): PlacedNode => ({ id: "c", label: "", at: [0, 0], kind: "circle", x, y, w: size, h: size });

describe("port anchoring", () => {
  it("anchors a box at the middle of each side", () => {
    const b = box(100, 50);
    expect(anchor(b, "top")).toEqual([100, 30]);
    expect(anchor(b, "right")).toEqual([150, 50]);
    expect(anchor(b, "bottom")).toEqual([100, 70]);
    expect(anchor(b, "left")).toEqual([50, 50]);
  });

  it("anchors a circle on its circumference, whatever its box", () => {
    const c = circle(0, 0, 64);
    expect(anchor(c, "right")).toEqual([32, 0]);
    expect(anchor(c, "top")).toEqual([0, -32]);
    expect(anchor({ ...c, kind: "icon", w: 44, h: 60 }, "left")).toEqual([-22, 0]);
  });

  it("picks the sides along the axis the nodes are furthest apart on", () => {
    expect(autoSides(box(0, 0), box(200, 30))).toEqual(["right", "left"]);
    expect(autoSides(box(200, 0), box(0, 30))).toEqual(["left", "right"]);
    expect(autoSides(box(0, 0), box(30, 200))).toEqual(["bottom", "top"]);
    expect(autoSides(box(0, 200), box(30, 0))).toEqual(["top", "bottom"]);
  });

  it("transposes sides for the tall layout", () => {
    expect(["top", "right", "bottom", "left"].map((s) => transposeSide(s as never))).toEqual(["left", "bottom", "right", "top"]);
  });

  it("sizes nodes by kind, a box with a sub line taller", () => {
    expect(nodeSize({})).toEqual([136, 44]);
    expect(nodeSize({ sub: "x" })).toEqual([136, 56]);
    expect(nodeSize({ kind: "pill", w: 90 })).toEqual([90, 30]);
    expect(nodeSize({ kind: "icon" })).toEqual([44, 44]);
  });

  it("places grid positions at cell centres", () => {
    expect(cellCentre([0, 0], [100, 80])).toEqual([50, 40]);
    expect(cellCentre([2, 1.5], [100, 80])).toEqual([250, 160]);
  });
});

describe("edge paths", () => {
  it("draws a straight edge between the facing ports", () => {
    const p = edgePath(box(100, 50), box(300, 50), { kind: "straight" });
    expect(p.d).toBe("M 150 50 L 250 50");
    expect(p.length).toBe(100);
    expect(p.mid).toEqual([200, 50]);
    expect(p.endDir).toEqual([1, 0]);
  });

  it("leaves a round node towards the other node's centre on a straight edge", () => {
    const p = edgePath(circle(0, 0, 40), { ...circle(300, 400, 40), id: "d" }, { kind: "straight" });
    expect(p.start[0]).toBeCloseTo(12);
    expect(p.start[1]).toBeCloseTo(16);
    expect(p.end[0]).toBeCloseTo(288);
    expect(p.end[1]).toBeCloseTo(384);
  });

  it("routes orthogonal edges through the middle when the ports face each other", () => {
    expect(orthogonalPoints([0, 0], "right", [100, 60], "left")).toEqual([
      [0, 0],
      [50, 0],
      [50, 60],
      [100, 60],
    ]);
    expect(orthogonalPoints([0, 0], "bottom", [80, 100], "top")).toEqual([
      [0, 0],
      [0, 50],
      [80, 50],
      [80, 100],
    ]);
  });

  it("uses one elbow when the ports cross, and none when aligned", () => {
    expect(orthogonalPoints([0, 0], "right", [100, 60], "top")).toEqual([
      [0, 0],
      [100, 0],
      [100, 60],
    ]);
    expect(orthogonalPoints([0, 0], "bottom", [100, 60], "left")).toEqual([
      [0, 0],
      [0, 60],
      [100, 60],
    ]);
    expect(orthogonalPoints([0, 10], "right", [100, 10], "left")).toEqual([
      [0, 10],
      [100, 10],
    ]);
  });

  it("rounds the corners, clamped to half a segment", () => {
    expect(roundedPath([[0, 0], [50, 0], [50, 60], [100, 60]], 8)).toBe("M 0 0 L 42 0 Q 50 0 50 8 L 50 52 Q 50 60 58 60 L 100 60");
    expect(roundedPath([[0, 0], [10, 0], [10, 100]], 8)).toBe("M 0 0 L 5 0 Q 10 0 10 5 L 10 100");
    expect(roundedPath([[0, 0], [10, 0]])).toBe("M 0 0 L 10 0");
  });

  it("gives an orthogonal edge its length, middle and end directions", () => {
    const p = edgePath(box(50, 20), box(250, 140), {});
    expect(p.kind).toBe("orthogonal");
    expect(p.fromSide).toBe("right");
    expect(p.toSide).toBe("left");
    expect(p.start).toEqual([100, 20]);
    expect(p.end).toEqual([200, 140]);
    expect(p.length).toBe(220);
    expect(p.mid).toEqual([150, 80]);
    expect(p.startDir).toEqual([1, 0]);
    expect(p.endDir).toEqual([1, 0]);
  });

  it("honours explicit sides", () => {
    const p = edgePath(box(50, 20), box(250, 140), { fromSide: "bottom", toSide: "top" });
    expect(p.start).toEqual([50, 40]);
    expect(p.end).toEqual([250, 120]);
    expect(p.d.startsWith("M 50 40 L 50")).toBe(true);
    expect(p.endDir).toEqual([0, 1]);
  });

  it("curves out along each port's normal", () => {
    const p = edgePath(box(0, 0), box(300, 100), { kind: "curved" });
    expect(p.d).toMatch(/^M 50 0 C [\d.]+ 0 [\d.]+ 100 250 100$/);
    expect(p.startDir).toEqual([1, 0]);
    expect(p.endDir).toEqual([1, 0]);
    expect(p.length).toBeGreaterThan(200);
    expect(p.mid[0]).toBeCloseTo(150, 0);
    expect(p.mid[1]).toBeCloseTo(50, 0);
    expect(bezierAt([0, 0], [0, 0], [10, 10], [10, 10], 1)).toEqual([10, 10]);
  });

  it("walks a polyline by length", () => {
    const line: [number, number][] = [[0, 0], [10, 0], [10, 10]];
    expect(pointAlong(line, 0)).toEqual([0, 0]);
    expect(pointAlong(line, 0.5)).toEqual([10, 0]);
    expect(pointAlong(line, 0.75)).toEqual([10, 5]);
    expect(pointAlong(line, 2)).toEqual([10, 10]);
    expect(simplify([[0, 0], [0, 0], [5, 0], [10, 0]])).toEqual([[0, 0], [10, 0]]);
  });
});

const flow: DiagramData = {
  title: "Flux",
  summary: "Trois étapes.",
  grid: { cols: 3, rows: 1, cell: [160, 100] },
  nodes: [
    { id: "a", label: "A", at: [0, 0] },
    { id: "b", label: "B", at: [1, 0], kind: "circle" },
    { id: "c", label: "C", at: [2, 0], atTall: [0, 3] },
  ],
  edges: [
    { from: "a", to: "b", label: "envoie" },
    { from: "b", to: "c", fromSide: "right", toSide: "left" },
    { from: "a", to: "ghost" },
  ],
  groups: [{ id: "g", label: "Groupe", nodes: ["a", "b"] }],
};

describe("layout", () => {
  it("places nodes on the grid and fits the viewBox around the content", () => {
    const l = layoutDiagram(flow);
    expect(l.nodes.map((n) => [n.x, n.y])).toEqual([[80, 50], [240, 50], [400, 50]]);
    const [x, y, w, h] = l.viewBox;
    expect(x).toBeLessThanOrEqual(80 - 68);
    expect(x + w).toBeGreaterThanOrEqual(400 + 68);
    expect(y).toBeLessThanOrEqual(l.groups[0].y);
    expect(y + h).toBeGreaterThanOrEqual(50 + 22);
  });

  it("skips edges to unknown nodes and keeps the others' indices", () => {
    const l = layoutDiagram(flow);
    expect(l.edges.map((e) => e.index)).toEqual([0, 1]);
  });

  it("transposes into the tall layout, sides included, unless a node says where", () => {
    const l = layoutDiagram(flow, "tall");
    expect(l.layout).toBe("tall");
    expect(l.nodes.map((n) => [n.x, n.y])).toEqual([[80, 50], [80, 150], [80, 350]]);
    expect(l.edges[0].fromSide).toBe("bottom");
    expect(l.edges[1].fromSide).toBe("bottom");
    expect(l.edges[1].toSide).toBe("top");
  });

  it("wraps a group around its nodes with room for its label", () => {
    const g = layoutDiagram(flow).groups[0];
    expect(g.x).toBe(80 - 68 - 14);
    expect(g.w).toBe(240 + 32 - (80 - 68) + 28);
    expect(g.y).toBe(50 - 32 - 14 - 16);
  });
});

describe("order and neighbours", () => {
  it("ranks nodes by distance from the sources", () => {
    expect(Object.fromEntries(ranks(flow))).toEqual({ a: 0, b: 1, c: 2 });
    const loop = { nodes: [{ id: "x" }, { id: "y" }, { id: "z" }], edges: [{ from: "x", to: "y" }, { from: "y", to: "x" }] } as never;
    expect(Object.fromEntries(ranks(loop))).toEqual({ x: 0, y: 1, z: 0 });
  });

  it("lights a node's edges and the nodes at their other ends", () => {
    const n = neighbourhood(flow, "b");
    expect([...n.nodes].sort()).toEqual(["a", "b", "c"]);
    expect([...n.edges]).toEqual([0, 1]);
    expect([...neighbourhood(flow, "c").nodes].sort()).toEqual(["b", "c"]);
  });

  it("describes the steps for screen readers", () => {
    expect(describeSteps(flow)).toEqual(["A → B : envoie", "B → C"]);
    expect(describeSteps({ ...flow, steps: ["Un", "Deux"] })).toEqual(["Un", "Deux"]);
  });
});

describe("scenario", () => {
  it("defaults to one step per rank, captioned by the steps when they match", () => {
    expect(scenarioOf(flow)).toEqual([
      { nodes: ["a"], caption: "A" },
      { nodes: ["b"], caption: "B" },
      { nodes: ["c"], caption: "C" },
    ]);
    expect(scenarioOf({ ...flow, steps: ["un", "deux", "trois"] }).map((s) => s.caption)).toEqual(["un", "deux", "trois"]);
  });

  it("keeps an explicit scenario, without unknown nodes or empty steps", () => {
    const scenario = scenarioOf({ ...flow, scenario: [{ nodes: ["a", "zz"], caption: "x" }, { nodes: ["zz"] }, { nodes: ["b", "c"] }] });
    expect(scenario).toEqual([{ nodes: ["a"], caption: "x" }, { nodes: ["b", "c"] }]);
  });

  it("gives each node its state at a step, and the edges that carry it", () => {
    const sc = scenarioOf(flow);
    expect(Object.fromEntries(stepStates(sc, 1))).toEqual({ a: "done", b: "running", c: "pending" });
    expect(Object.fromEntries(stepStates(sc, -1))).toEqual({ a: "pending", b: "pending", c: "pending" });
    expect([...stepEdges(flow, sc, 1)]).toEqual([0]);
    expect([...stepEdges(flow, sc, 2)]).toEqual([1]);
    expect([...stepEdges(flow, sc, 0)]).toEqual([]);
    expect([...stepEdges(flow, sc, 9)]).toEqual([]);
  });

  it("a node met again in a loop takes its latest started state", () => {
    const sc = [{ nodes: ["a"] }, { nodes: ["b"] }, { nodes: ["a"] }];
    expect(stepStates(sc, 1).get("a")).toBe("done");
    expect(stepStates(sc, 2).get("a")).toBe("running");
  });
});

describe("counters", () => {
  it("counts up, eased, and formats in French", () => {
    const c = { to: 12400, suffix: " visites" };
    expect(countAt(c, 0)).toBe(0);
    expect(countAt(c, 1)).toBe(12400);
    expect(countAt(c, 0.5)).toBeGreaterThan(6200);
    expect(formatCount(c, 12400)).toBe("12\u202f400 visites");
    expect(formatCount({ to: 3, decimals: 1, prefix: "+" }, 2.5)).toBe("+2,5");
  });
});

describe("zoom and pan", () => {
  it("zooms around the centre and keeps the view inside the content", () => {
    expect(zoomViewBox([0, 0, 400, 200], { k: 1, x: 0.3, y: 0 })).toEqual([0, 0, 400, 200]);
    expect(zoomViewBox([0, 0, 400, 200], { k: 2, x: 0, y: 0 })).toEqual([100, 50, 200, 100]);
    expect(zoomViewBox([0, 0, 400, 200], { k: 2, x: 1, y: -1 })).toEqual([200, 0, 200, 100]);
    expect(clampView({ k: 9, x: 0, y: 0 }).k).toBe(4);
    expect(clampView({ k: 0.2, x: 0.4, y: 0 })).toEqual({ k: 1, x: 0, y: 0 });
  });
});
