// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { BarList } from "../charts/bar-list";
import { AreaChart } from "../charts/chart-area";
import { BarChart } from "../charts/chart-bar";
import { DonutChart } from "../charts/chart-donut";
import { Gauge } from "../charts/gauge";
import { Heatmap } from "../charts/heatmap";
import { KpiTile } from "../charts/kpi-tile";
import { ProgressRing } from "../charts/progress-ring";
import { RiskMatrix, riskCell, riskLevel } from "../charts/risk-matrix";
import { Sankey } from "../charts/sankey";

const AXE = { rules: { region: { enabled: false } } };
const NNBSP = " ";

beforeAll(() => {
  // jsdom lays nothing out: give every element a width so the charts draw.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getBoundingClientRect = function () {
    return { x: 0, y: 0, top: 0, left: 0, right: 640, bottom: 240, width: 640, height: 240, toJSON() {} } as DOMRect;
  };
});

afterEach(cleanup);

const DATA = [
  { mois: "janv.", visites: 1200, avant: 1000 },
  { mois: "févr.", visites: 1840, avant: 1500 },
  { mois: "mars", visites: 1610, avant: 1700 },
];

describe("cartesian charts", () => {
  it("names the figure, writes a summary and a fr-FR data table, draws the plot", () => {
    const { container } = render(
      <AreaChart label="Visites par mois" data={DATA} x="mois" xLabel="Mois" series={[{ key: "visites", label: "Visites" }]} />,
    );
    const figure = screen.getByRole("figure", { name: "Visites par mois" });
    expect(within(figure).getByText(/de janv\. à mars\. Visites : de 1\s200 à 1\s610, au plus haut 1\s840 \(févr\.\)/)).toBeTruthy();
    const table = within(figure).getByRole("table");
    expect(within(table).getByRole("rowheader", { name: "févr." })).toBeTruthy();
    expect(within(table).getByRole("cell", { name: `1${NNBSP}840` })).toBeTruthy();
    expect(container.querySelector("svg path")).toBeTruthy();
  });

  it("walks the points with the arrow keys and announces them", () => {
    render(<AreaChart label="Visites" data={DATA} x="mois" series={[{ key: "visites", label: "Visites" }, { key: "avant", label: "Avant", dashed: true }]} />);
    const plot = screen.getByRole("group", { name: "Visites" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot.textContent).toContain(`janv. : Visites 1${NNBSP}200, Avant 1${NNBSP}000`);
    fireEvent.keyDown(plot, { key: "End" });
    expect(plot.textContent).toContain(`mars : Visites 1${NNBSP}610`);
    fireEvent.keyDown(plot, { key: "Escape" });
    expect(plot.querySelector("[data-slot=chart-tooltip]")).toBeNull();
  });

  it("gives the stack total in the tooltip of a stacked bar chart", () => {
    const { container } = render(
      <BarChart label="Visites" stacked data={DATA} x="mois" series={[{ key: "visites", label: "Visites" }, { key: "avant", label: "Avant" }]} />,
    );
    fireEvent.keyDown(screen.getByRole("group", { name: "Visites" }), { key: "ArrowRight" });
    const tip = container.querySelector("[data-slot=chart-tooltip]")!;
    expect(tip.textContent).toContain("Total");
    expect(tip.textContent).toContain(`2${NNBSP}200`);
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <AreaChart label="Visites" data={DATA} x="mois" series={[{ key: "visites", label: "Visites" }]} />
        <BarChart label="Barres" data={DATA} x="mois" series={[{ key: "visites", label: "Visites" }]} />
        <BarList label="Pages" items={[{ label: "/", value: 10, href: "/" }, { label: "/tarifs", value: 4 }]} share />
      </div>,
    );
    expect((await axe(container, AXE)).violations).toEqual([]);
  });
});

describe("indicators", () => {
  it("reads the KPI value and its change in words, never the counting digits", () => {
    render(<KpiTile label="Revenus" value={48250} previous={42900} format={{ suffix: " €" }} trend={[1, 2, 3]} />);
    expect(screen.getByText(/^48\s250 €, en hausse de 12,5 % vs période précédente$/)).toBeTruthy();
  });

  it("treats a fall as good news when lower is better", () => {
    const { container } = render(<KpiTile label="Délai" value={1.8} previous={2.4} invert format={{ suffix: " h" }} />);
    expect(screen.getByText(/en baisse de 25 %/)).toBeTruthy();
    const chip = container.querySelector("[data-slot=kpi-tile] span.font-mono") as HTMLElement;
    expect(chip.style.color).toContain("--primary");
  });

  it("exposes the ring and the gauge as a progressbar and a meter", () => {
    render(
      <div>
        <ProgressRing value={40} label="Profil" />
        <Gauge value={72} label="Score" bands={[{ to: 50, label: "Fragile" }, { to: 80, label: "Correct" }, { to: 100, label: "Excellent" }]} />
      </div>,
    );
    expect(screen.getByRole("progressbar", { name: "Profil" }).getAttribute("aria-valuetext")).toBe("40 %");
    const meter = screen.getByRole("meter", { name: "Score" });
    expect(meter.getAttribute("aria-valuenow")).toBe("72");
    expect(meter.getAttribute("aria-valuetext")).toBe("72, Correct");
  });

  it("gives donut shares that add up to 100 and announces the picked segment", () => {
    render(<DonutChart label="Canaux" data={[{ label: "A", value: 1 }, { label: "B", value: 1 }, { label: "C", value: 1 }]} />);
    const cells = screen.getAllByRole("cell").filter((c) => c.textContent?.endsWith("%"));
    expect(cells.reduce((s, c) => s + Number(c.textContent!.replace(/\D/g, "")), 0)).toBe(100);
    const plot = screen.getByRole("group", { name: "Canaux" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot.textContent).toContain("A : 1");
  });
});

describe("advanced", () => {
  it("summarises a heatmap by month and walks its days", () => {
    render(
      <Heatmap
        label="Activité"
        from="2026-11-28"
        to="2026-12-03"
        data={[
          { date: "2026-11-30", value: 4 },
          { date: "2026-12-02", value: 9 },
        ]}
        valueLabel={(v) => `${v} commits`}
      />,
    );
    const table = screen.getByRole("table");
    expect(within(table).getByRole("rowheader", { name: "novembre 2026" })).toBeTruthy();
    expect(within(table).getByRole("rowheader", { name: "décembre 2026" })).toBeTruthy();
    const plot = screen.getByRole("group", { name: "Activité" });
    fireEvent.keyDown(plot, { key: "Home" });
    expect(plot.textContent).toContain("sam. 28 nov. 2026 : 0 commits");
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    expect(plot.textContent).toContain("lun. 30 nov. 2026 : 4 commits");
  });

  it("lays out a sankey and lists its flows", () => {
    const { container } = render(
      <Sankey
        label="Parcours"
        nodes={[
          { id: "a", label: "Recherche" },
          { id: "b", label: "Direct" },
          { id: "c", label: "Essai" },
          { id: "d", label: "Client" },
        ]}
        links={[
          { source: "a", target: "c", value: 60 },
          { source: "b", target: "c", value: 40 },
          { source: "c", target: "d", value: 30 },
        ]}
      />,
    );
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(container.querySelectorAll("svg rect")).toHaveLength(4);
    const plot = screen.getByRole("group", { name: "Parcours" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot.textContent).toContain("Recherche vers Essai : 60, 100 % de Recherche");
  });
});

describe("risk matrix (after Probo)", () => {
  it("scales the severity bands to the matrix", () => {
    expect(riskLevel(4)).toBe(0);
    expect(riskLevel(5)).toBe(1);
    expect(riskLevel(15)).toBe(2);
    expect(riskLevel(5, { rows: 3, cols: 3 })).toBe(1);
    expect(riskLevel(6, { rows: 3, cols: 3 })).toBe(2);
    expect(riskCell({ id: "x", name: "x", inherentLikelihood: 2, inherentImpact: 6 }, "inherent")).toBeNull();
    expect(riskCell({ id: "x", name: "x", netLikelihood: 2, netImpact: 3 }, "net")).toEqual({ likelihood: 2, impact: 3 });
  });

  const RISKS = [
    { id: "1", name: "Fuite de données", inherentLikelihood: 4, inherentImpact: 5, residualLikelihood: 2, residualImpact: 4 },
    { id: "2", name: "Panne fournisseur", inherentLikelihood: 4, inherentImpact: 5, residualLikelihood: 3, residualImpact: 3 },
    { id: "3", name: "Erreur de saisie", inherentLikelihood: 3, inherentImpact: 1 },
  ];

  it("counts risks per cell, lists the risks of a picked cell, and switches view", async () => {
    const { container } = render(<RiskMatrix risks={RISKS} />);
    const cell = screen.getByRole("button", { name: "2 risques, vraisemblance 4, impact 5, critique" });
    fireEvent.click(cell);
    expect(cell.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Fuite de données")).toBeTruthy();
    expect(screen.getByText("Panne fournisseur")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Résiduel" }));
    expect(screen.queryByRole("button", { name: /vraisemblance 4, impact 5/ })).toBeNull();
    expect(screen.getByRole("button", { name: "1 risque, vraisemblance 2, impact 4, élevé" })).toBeTruthy();
    expect((await axe(container, AXE)).violations).toEqual([]);
  });
});
