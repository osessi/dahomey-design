// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { layout } from "./engine";
import database from "./figures/database";
import neuralNetwork from "./figures/neural-network";
import { Isometric } from "./isometric";
import { ISO_STYLES } from "./types";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function reduce(on: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: on && query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

/** Moves the pointer to a viewBox point over a 400 × 320 box at the origin. */
function pointAt(svg: Element, x: number, y: number) {
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 320, right: 400, bottom: 320, x: 0, y: 0, toJSON: () => ({}) });
  fireEvent.pointerMove(svg, { clientX: x, clientY: y });
}

describe("Isometric", () => {
  it("is an image named by the figure's title, without accessibility violations", async () => {
    reduce(false);
    const { container } = render(<Isometric figure={database} />);
    expect(screen.getByRole("img", { name: "Base de données" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("renders each style", () => {
    reduce(false);
    for (const variant of ISO_STYLES) {
      const { container, unmount } = render(<Isometric figure={database} variant={variant} />);
      const svg = container.querySelector("svg")!;
      expect(svg.getAttribute("data-variant")).toBe(variant);
      const dashed = container.querySelectorAll("[stroke-dasharray]").length;
      expect(dashed > 0).toBe(variant === "dots");
      unmount();
    }
  });

  it("moves the group under the pointer and lights it, then puts it back", () => {
    reduce(false);
    const { container } = render(<Isometric figure={database} />);
    const svg = container.querySelector("svg")!;
    const top = layout(database).groups.find((g) => g.id === "l2")!;
    pointAt(svg, top.centre[0], top.centre[1]);
    expect(svg.getAttribute("data-active")).toBe("l2");
    const moved = container.querySelector('path[data-group="l2"][data-role="sil"]') as SVGPathElement;
    expect(moved.style.transform).toBe(`translate(${top.offset[0]}px, ${top.offset[1]}px)`);
    expect(moved.getAttribute("stroke")).toContain("--iso-accent");
    fireEvent.pointerLeave(svg);
    expect(svg.getAttribute("data-active")).toBe("");
    expect(moved.style.transform).toMatch(/^translate\(0px(, 0px)?\)$/);
  });

  it("stretches the links of the node that rises, so they stay attached", () => {
    reduce(false);
    const { container } = render(<Isometric figure={neuralNetwork} />);
    const svg = container.querySelector("svg")!;
    const node = layout(neuralNetwork).groups.find((g) => g.id === "n11")!;
    pointAt(svg, node.centre[0], node.centre[1]);
    expect(svg.getAttribute("data-active")).toBe("n11");
    const link = [...container.querySelectorAll("path[data-ends]")].find((p) => p.getAttribute("data-ends")!.split(" ").includes("n11")) as SVGPathElement;
    expect(link.style.transform).toMatch(/^matrix\(/);
    expect(link.getAttribute("stroke")).toContain("--iso-accent");
  });

  it("stays still under reduced motion", () => {
    reduce(true);
    const { container } = render(<Isometric figure={database} />);
    const svg = container.querySelector("svg")!;
    const top = layout(database).groups.find((g) => g.id === "l2")!;
    pointAt(svg, top.centre[0], top.centre[1]);
    expect(svg.getAttribute("data-active")).toBe("");
    for (const el of container.querySelectorAll("[data-group]")) expect((el as SVGElement).style.transform).toBe("");
  });

  it("takes a custom accent colour and mirrors", () => {
    reduce(false);
    const { container } = render(<Isometric figure={database} color="#3172e0" mirror />);
    const svg = container.querySelector("svg")!;
    expect(svg.style.getPropertyValue("--iso-accent")).toBe("#3172e0");
    expect(container.querySelector("g")!.getAttribute("transform")).toBe("matrix(-1 0 0 1 400 0)");
  });
});
