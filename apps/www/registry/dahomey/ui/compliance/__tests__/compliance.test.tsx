// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import type { Framework, SoaEntry } from "../compliance-core";
import { ControlList } from "../control-list";
import { SoaTable } from "../soa-table";
import { TrustCenter } from "../trust-center";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(cleanup);

const FW: Framework = {
  id: "f",
  name: "ISO/IEC 27001",
  version: "2022",
  controls: [
    { id: "a", ref: "5.1", section: "Organisation", title: "Politiques", measures: [{ id: "m1", name: "Politique signée", state: "implemented" }, { id: "m2", name: "Revue annuelle", state: "not-started" }] },
    { id: "b", ref: "8.13", section: "Technique", title: "Sauvegarde", measures: [{ id: "m3", name: "Sauvegarde chiffrée", state: "implemented" }] },
  ],
};

describe("ControlList", () => {
  it("shows progress, unfolds a control, and has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<ControlList defaultFramework={FW} />);
    expect(screen.getByRole("meter", { name: "Avancement des mesures" }).getAttribute("aria-valuenow")).toBe("67");
    const row = screen.getByRole("button", { name: /5\.1.*Politiques.*1 sur 2 mesures en place/ });
    expect(row.getAttribute("aria-expanded")).toBe("false");
    await user.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Revue annuelle")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("filters by state and changes a measure's state from its menu", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlList defaultFramework={FW} defaultOpen={["a"]} onFrameworkChange={onChange} />);
    await user.click(screen.getByRole("radio", { name: /En place/ }));
    expect(screen.queryByRole("button", { name: /5\.1/ })).toBeNull();
    await user.click(screen.getByRole("radio", { name: /Tous/ }));
    await user.click(screen.getByRole("button", { name: /État de « Revue annuelle »/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: "En place" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].controls[0].measures[1].state).toBe("implemented");
  });
});

const SOA: SoaEntry[] = [
  { id: "a", ref: "5.15", title: "Contrôle d'accès", applicable: true, reasons: ["risk"], maturity: "managed" },
  { id: "b", ref: "7.4", title: "Surveillance physique", applicable: false, reasons: [], maturity: "none" },
];

describe("SoaTable", () => {
  it("says what is missing, accepts a justification, and has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<SoaTable defaultEntries={SOA} />);
    expect(screen.getByText("1 ligne à compléter")).toBeTruthy();
    const field = screen.getByRole("textbox", { name: "Justification de 7.4" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    await user.type(field, "Aucun local à nous.");
    expect(screen.getByText("Prête à publier")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("toggles applicability and reasons, and exports formula-safe CSV", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    render(<SoaTable defaultEntries={[{ ...SOA[0], justification: "=cmd()" }]} onExport={onExport} />);
    const group = screen.getByRole("radiogroup", { name: "5.15 applicable" });
    await user.click(within(group).getByRole("radio", { name: "Non" }));
    // Excluded with a justification already written: nothing is missing.
    expect(screen.getByText("Prête à publier")).toBeTruthy();
    await user.click(within(group).getByRole("radio", { name: "Oui" }));
    await user.click(screen.getByRole("button", { name: "Réglementaire" }));
    expect(screen.getByRole("button", { name: "Réglementaire" }).getAttribute("aria-pressed")).toBe("true");
    await user.click(screen.getByRole("button", { name: "Exporter en CSV" }));
    expect(onExport.mock.calls[0][0]).toContain(";'=cmd()");
  });
});

describe("TrustCenter", () => {
  const props = {
    organization: { name: "Atelier Nokoué", tagline: "Sécurité", website: "javascript:alert(1)" },
    frameworks: [{ id: "iso", name: "ISO/IEC 27001", status: "certified" as const }],
    documents: [
      { id: "d1", title: "Politique", category: "Politiques", access: "public" as const, updated: "2026-10-02", href: "javascript:alert(1)" },
      { id: "d2", title: "Certificat", category: "Certificats", access: "request" as const, updated: "2026-03-20" },
      { id: "d3", title: "Pentest", category: "Rapports", access: "nda" as const, updated: "2026-07-11" },
    ],
    subprocessors: [{ id: "p", name: "Hébergeur", purpose: "Serveurs", location: "France" }],
    updates: [{ id: "u", date: "2026-11-28", title: "Nouveau sous-traitant", text: "Texte" }],
  };

  it("renders its sections, drops unsafe links, and has no axe violations", async () => {
    const { container } = render(<TrustCenter {...props} onRequestAccess={() => {}} />);
    expect(screen.getByRole("heading", { name: /Atelier Nokoué/ })).toBeTruthy();
    expect(screen.getByText("Certifié")).toBeTruthy();
    expect(container.querySelector('a[href^="javascript"]')).toBeNull();
    expect(await violations(container)).toEqual([]);
  });

  it("collects an access request and hands it to the callback only", async () => {
    const user = userEvent.setup();
    const onRequestAccess = vi.fn().mockResolvedValue(undefined);
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<TrustCenter {...props} onRequestAccess={onRequestAccess} />);
    await user.click(screen.getByRole("tab", { name: /Documents/ }));
    await user.click(screen.getByRole("checkbox", { name: "Choisir « Pentest »" }));
    await user.click(screen.getAllByRole("button", { name: "Demander l'accès" }).at(-1)!);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/accord de confidentialité/)).toBeTruthy();
    await user.type(within(dialog).getByLabelText("Courriel professionnel"), "pas-un-courriel");
    await user.click(within(dialog).getByRole("button", { name: "Envoyer la demande" }));
    expect(within(dialog).getByRole("alert").textContent).toBe("Saisis un courriel valide.");
    await user.clear(within(dialog).getByLabelText("Courriel professionnel"));
    await user.type(within(dialog).getByLabelText("Courriel professionnel"), "afi@client.example");
    await user.click(within(dialog).getByRole("button", { name: "Envoyer la demande" }));
    await waitFor(() => expect(onRequestAccess).toHaveBeenCalledWith({ email: "afi@client.example", company: "", documents: ["d3"] }));
    expect(await screen.findByText("Demande envoyée")).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
