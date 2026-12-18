// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Diagram } from "./diagram";
import type { DiagramData } from "./geometry";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function reduce(on: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: on && query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const data: DiagramData = {
  title: "Flux de commande",
  summary: "Une commande passe du panier au paiement puis à l'expédition.",
  grid: { cols: 3, rows: 1 },
  nodes: [
    { id: "cart", label: "Panier", at: [0, 0] },
    { id: "pay", label: "Paiement", at: [1, 0], count: { to: 1240, suffix: " €" } },
    { id: "ship", label: "Expédition", at: [2, 0] },
  ],
  edges: [
    { from: "cart", to: "pay", label: "valide" },
    { from: "pay", to: "ship" },
  ],
};

describe("Diagram", () => {
  it("is an image named by its title and summary, with the steps for screen readers, without axe violations", async () => {
    reduce(false);
    const { container } = render(<Diagram data={data} />);
    const imgs = screen.getAllByRole("img", { name: /Flux de commande\. Une commande passe/ });
    expect(imgs.map((i) => i.getAttribute("data-layout"))).toEqual(["wide", "tall"]);
    const list = screen.getByRole("list", { name: "Étapes" });
    expect(list.textContent).toContain("Panier → Paiement : valide");
    expect(imgs[0].getAttribute("aria-describedby")).toBe(list.id);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("only scales down when the diagram asks for it", () => {
    reduce(false);
    render(<Diagram data={{ ...data, mobile: "scale" }} />);
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("lights the hovered node, its edges and neighbours, and dims the rest", () => {
    reduce(false);
    const { container } = render(<Diagram data={data} />);
    const svg = container.querySelector('svg[data-layout="wide"]')!;
    fireEvent.pointerEnter(svg.querySelector('[data-node="cart"]')!);
    expect(svg.querySelector('[data-node="cart"]')!.getAttribute("data-state")).toBe("active");
    expect(svg.querySelector('[data-node="pay"]')!.getAttribute("data-state")).toBe("near");
    expect(svg.querySelector('[data-node="ship"]')!.getAttribute("data-state")).toBe("dim");
    expect(svg.querySelector('[data-edge="0"]')!.getAttribute("data-state")).toBe("lit");
    expect(svg.querySelector('[data-edge="1"]')!.getAttribute("data-state")).toBe("dim");
    fireEvent.pointerLeave(svg);
    expect(svg.querySelector('[data-node="ship"]')!.getAttribute("data-state")).toBe("idle");
  });

  it("is still under reduced motion: no packets, counters at their value", () => {
    reduce(true);
    const { container } = render(<Diagram data={data} />);
    expect(container.firstElementChild!.getAttribute("data-phase")).toBe("static");
    expect(container.querySelectorAll("[data-packet]")).toHaveLength(0);
    expect(container.querySelector("[data-count]")!.textContent).toBe("1 240 €");
  });

  it("plays the scenario step by step from the toolbar, with captions", () => {
    reduce(true);
    vi.useFakeTimers();
    const { container } = render(<Diagram data={data} controls />);
    fireEvent.click(screen.getByRole("button", { name: "Jouer le scénario" }));
    const svg = container.querySelector('svg[data-layout="wide"]')!;
    const state = (id: string) => svg.querySelector(`[data-node="${id}"]`)!.getAttribute("data-state");
    expect([state("cart"), state("pay"), state("ship")]).toEqual(["running", "pending", "pending"]);
    expect(container.querySelector("[data-diagram-caption]")!.textContent).toBe("1/3 · Panier");
    act(() => void vi.advanceTimersByTime(1400));
    expect([state("cart"), state("pay"), state("ship")]).toEqual(["done", "running", "pending"]);
    expect(svg.querySelector('[data-edge="0"]')!.getAttribute("data-state")).toBe("lit");
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => void vi.advanceTimersByTime(5000));
    expect(state("pay")).toBe("running");
  });

  it("zooms in and out from the toolbar, and fits again", () => {
    reduce(true);
    const { container } = render(<Diagram data={data} controls />);
    const svg = container.querySelector('svg[data-layout="wide"]')!;
    const fit = svg.getAttribute("viewBox");
    expect(screen.getByRole("button", { name: "Dézoomer" })).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "Zoomer" }));
    expect(svg.getAttribute("data-zoom")).toBe("1.4");
    expect(svg.getAttribute("viewBox")).not.toBe(fit);
    fireEvent.click(screen.getByRole("button", { name: "Ajuster" }));
    expect(svg.getAttribute("viewBox")).toBe(fit);
  });

  it("takes a preset's data and icons", () => {
    reduce(true);
    const Dot = () => <circle data-testid="icon" r={1} />;
    render(<Diagram preset={{ data: { ...data, nodes: [{ ...data.nodes[0], icon: "Dot" }] }, icons: { Dot } }} />);
    expect(screen.getAllByTestId("icon").length).toBeGreaterThan(0);
  });
});
