// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { BounceLoader } from "../bounce-loader";
import { ConnectorBeams } from "../connector-beams";
import { DirectorySearch } from "../directory-search";
import { DocumentRegistry } from "../document-registry";
import { EInvoiceViewer } from "../einvoice-viewer";
import { EventTimeline } from "../event-timeline";
import { FactGrid } from "../fact-grid";
import { FeatureCarousel } from "../feature-carousel";
import { FileGallery } from "../file-preview";
import { HeroKenBurns } from "../hero-kenburns";
import { IdBadge, IdBadgeDrop } from "../id-badge";
import { ImageAnnotations } from "../image-annotations";
import { InvoiceHistory } from "../invoice-history";
import { LegalPage } from "../legal-page";
import { PaymentFailure } from "../payment-failure";
import { ReviewBoard } from "../review-board";
import { SupportLauncher } from "../support-launcher";
import { TextOutlineReveal } from "../text-outline-reveal";
import { UnitPriceCard } from "../unit-price-card";
import { VoicePicker } from "../voice-picker";

/* A few DOM matchers, written here (the project does not load jest-dom). */
interface DomMatchers<R = unknown> {
  toHaveAttribute(name: string, value?: string): R;
  toBeInTheDocument(): R;
  toHaveTextContent(text: string | RegExp): R;
  toHaveFocus(): R;
  toBeDisabled(): R;
  toHaveValue(value: number | string): R;
  toBeVisible(): R;
}
declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Assertion<T = any> extends DomMatchers<T> {}
}
const result = (pass: boolean, what: string) => ({ pass, message: () => (pass ? `expected not ${what}` : `expected ${what}`) });
expect.extend({
  toHaveAttribute: (el: Element, name: string, value?: string) =>
    result(!!el && el.hasAttribute(name) && (value === undefined || el.getAttribute(name) === value), `[${name}${value === undefined ? "" : `="${value}"`}], got "${el?.getAttribute(name)}"`),
  toBeInTheDocument: (el: Element | null) => result(!!el && el.ownerDocument.contains(el), "element in the document"),
  toHaveTextContent: (el: Element, text: string | RegExp) => {
    const got = (el?.textContent ?? "").replace(/\s+/g, " ");
    return result(typeof text === "string" ? got.includes(text) : text.test(got), `text ${String(text)}, got "${got}"`);
  },
  toHaveFocus: (el: Element) => result(el.ownerDocument.activeElement === el, "focus"),
  toBeDisabled: (el: HTMLButtonElement) => result(el.disabled, "disabled"),
  toHaveValue: (el: HTMLInputElement, value: number | string) => result(String(el.value) === String(value), `value ${value}, got ${el.value}`),
  toBeVisible: (el: Element) => {
    let visible = true;
    for (let n: Element | null = el; n; n = n.parentElement) if ((n as HTMLElement).hidden) visible = false;
    return result(visible, "visible");
  },
});

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  Element.prototype.scrollIntoView ??= function () {};
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  window.HTMLMediaElement.prototype.pause = () => {};
});
afterEach(cleanup);

const NOW = new Date("2026-12-18T10:30:00");

describe("page sections", () => {
  it("unit price card: cadence radiogroup by arrows, stepper bounds, total and saving", async () => {
    const user = userEvent.setup();
    const { container } = render(<UnitPriceCard unit={{ one: "agent", many: "agents" }} prices={{ monthly: 4900, annual: 49000 }} includes={["Répond jour et nuit"]} max={3} action={{ label: "Essayer", href: "#e" }} />);
    const monthly = screen.getByRole("radio", { name: "Mensuel" });
    expect(monthly).toHaveAttribute("aria-checked", "true");
    monthly.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: /Annuel/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: /Annuel/ })).toHaveFocus();
    expect(container.textContent).toMatch(/98\s€ d.économie par agent/);
    const more = screen.getByRole("button", { name: "Ajouter un" });
    await user.click(more);
    await user.click(more);
    expect(more).toBeDisabled();
    expect(screen.getByRole("spinbutton", { name: "Nombre" })).toHaveValue(3);
    expect(container.querySelector("output")?.textContent).toMatch(/1\s470\s€/);
    expect(screen.getByRole("link", { name: "Essayer" })).toHaveAttribute("href", "#e");
    expect(await violations(container)).toEqual([]);
  });

  it("legal page: numbered sections, contents with current location, copy link announced", async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
    const { container } = render(
      <LegalPage
        title="Conditions"
        updatedAt="2026-11-04"
        updateHash={false}
        sections={[
          { id: "objet", title: "Objet", content: <p>Texte.</p> },
          { id: "compte", title: "Compte", content: <p>Texte.</p> },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Sommaire" });
    expect(within(nav).getByRole("link", { name: /Objet/ })).toHaveAttribute("aria-current", "location");
    expect(screen.getByText(/4 nov\. 2026/)).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Copier le lien de la section « Compte »/ })));
    expect(write).toHaveBeenCalledWith(expect.stringMatching(/#compte$/));
    expect(screen.getByRole("status")).toHaveTextContent("Lien copié");
    expect(await violations(container)).toEqual([]);
  });

  it("feature carousel: tabs move by arrows and a pause button stops the tour", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FeatureCarousel
        features={[
          { id: "a", title: "Ventes", description: "Suivre.", media: <p>Vue A</p> },
          { id: "b", title: "Factures", description: "Facturer.", media: <p>Vue B</p> },
        ]}
      />,
    );
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    tabs[0].focus();
    await user.keyboard("{ArrowDown}");
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", tabs[1].id);
    const pause = screen.getByRole("button", { name: "Mettre en pause" });
    await user.click(pause);
    expect(screen.getByRole("button", { name: "Lire" })).toHaveAttribute("aria-pressed", "true");
    expect(await violations(container)).toEqual([]);
  });

  it("Ken Burns hero: one slide shown and read, controls named, counter follows", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <HeroKenBurns
        title="Le lac et la côte"
        slides={[
          { src: "/a.webp", alt: "Maisons sur pilotis", caption: "Ganvié" },
          { src: "/b.webp", alt: "Une plage", caption: "Ouidah" },
        ]}
        stats={[{ value: "14", label: "circuits" }]}
      />,
    );
    expect(screen.getByRole("region", { name: "Le lac et la côte" })).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("img", { name: "Maisons sur pilotis" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Une plage" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Photo suivante" }));
    expect(screen.getByRole("img", { name: "Une plage" })).toBeInTheDocument();
    expect(container.textContent).toContain("Ouidah");
    expect(screen.getByRole("button", { name: "Mettre le diaporama en pause" })).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });

  it("fact grid: figures written in full for assistive tech, live cells labelled", async () => {
    const { container } = render(
      <FactGrid
        facts={[
          { value: 99.95, decimals: 2, unit: "%", label: "Disponibilité", live: true, source: "Sonde" },
          { value: "24 h / 24", label: "Surveillance" },
        ]}
      />,
    );
    expect(container.querySelector(".sr-only")?.textContent).toMatch(/99,95 %/);
    expect(screen.getByText("En continu")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(await violations(container)).toEqual([]);
  });
});

describe("effects", () => {
  const person = { name: "Awa Mensah", role: "Responsable pédagogique", id: "AN-0427", org: "Atelier", facts: [{ label: "Depuis", value: "2021" }] };

  it("ID badge: a named, focusable group; the drop opens on focus and closes on Escape", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div>
        <IdBadge person={person} />
        <IdBadgeDrop person={{ ...person, name: "Koffi Agbodjan" }}>
          {/* An avatar: a picture, no text. */}
          <img src="/k.webp" alt="" width={30} height={30} />
        </IdBadgeDrop>
      </div>,
    );
    expect(screen.getByRole("group", { name: "Badge de Awa Mensah" })).toHaveAttribute("tabindex", "0");
    const trigger = screen.getByRole("button", { name: "Voir le badge de Koffi Agbodjan" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("group", { name: "Badge de Koffi Agbodjan" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
    expect(await violations(container)).toEqual([]);
  });

  it("text outline reveal: the word names the drawing; as a link it is focusable", async () => {
    const { container } = render(<TextOutlineReveal text="Dahomey" href="#a" />);
    expect(screen.getByRole("img", { name: "Dahomey" })).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "#a");
    expect(await violations(container)).toEqual([]);
  });

  it("connector beams: decorative lines around named, focusable nodes", async () => {
    const { container } = render(
      <ConnectorBeams label="Sources" links={[{ from: "a", to: "b", label: "webhook" }]}>
        <div data-node="a" tabIndex={0}>
          Agenda
        </div>
        <div data-node="b" tabIndex={0}>
          Relances
        </div>
      </ConnectorBeams>,
    );
    expect(screen.getByRole("group", { name: "Sources" })).toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(await violations(container)).toEqual([]);
  });

  it("bounce loader: a status with its label, balls hidden", async () => {
    const { container } = render(<BounceLoader balls={3} label="Chargement des cours" />);
    expect(screen.getByRole("status")).toHaveTextContent("Chargement des cours");
    expect(container.querySelectorAll("[aria-hidden] > span.rounded-full")).toHaveLength(3);
    expect(await violations(container)).toEqual([]);
  });
});

describe("app screens", () => {
  it("event timeline: groups by day, filters by type, opens details", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <EventTimeline
        now={NOW}
        types={{ pay: { label: "Paiements" }, doc: { label: "Documents" } }}
        events={[
          { id: "1", at: "2026-12-18T09:00:00", type: "pay", title: "Virement reçu" },
          { id: "2", at: "2026-12-17T09:00:00", type: "doc", title: "Convention signée", detail: <p>Signature vérifiée.</p> },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Aujourd'hui" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hier" })).toBeInTheDocument();
    const row = screen.getByRole("button", { name: /Convention signée/ });
    await user.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Signature vérifiée.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Paiements/ }));
    expect(screen.queryByText("Virement reçu")).toBeNull();
    expect(screen.getByText("1 évènement")).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });

  it("directory search: accent-free search, group chips, CSV of what is shown", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn().mockReturnValue(false);
    const { container } = render(
      <DirectorySearch
        onExport={onExport}
        entries={[
          { id: "1", name: "Élodie Hounkpè", role: "Formatrice", city: "Cotonou", group: "Littoral", tags: ["Paie"] },
          { id: "2", name: "Koffi Agbodjan", role: "Consultant", city: "Porto-Novo", group: "Ouémé" },
        ]}
      />,
    );
    await user.type(screen.getByRole("searchbox", { name: "Rechercher" }), "elodie");
    expect(screen.getByText("1 sur 2 fiches")).toBeInTheDocument();
    expect(container.querySelector("mark")?.textContent).toBe("Élodie");
    await user.click(screen.getByRole("button", { name: "Exporter en CSV" }));
    const [csv, rows] = onExport.mock.calls[0];
    expect(rows).toHaveLength(1);
    expect(csv.split("\r\n")[1]).toMatch(/^Élodie Hounkpè,Formatrice/);
    await user.click(screen.getByRole("button", { name: "Tout effacer" }));
    await user.click(screen.getByRole("button", { name: /Ouémé/ }));
    expect(screen.getByText("Koffi Agbodjan")).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });

  it("e-invoice viewer: three tabs, totals rate by rate, checks with words", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <EInvoiceViewer
        invoice={{
          number: "F-1",
          issuedAt: "2026-12-02",
          dueAt: "2027-01-01",
          seller: { name: "Vendeur", address: "Lyon", siren: "732829320", vatId: "FR44732829320" },
          buyer: { name: "Acheteur", address: "Marseille" },
          lines: [
            { label: "Formation", quantity: 2, unit: 65000, vat: 20 },
            { label: "Supports", quantity: 12, unit: 1500, vat: 5.5 },
          ],
          declared: { net: 148000, vat: 26990, gross: 174990 },
        }}
      />,
    );
    expect(container.textContent).toMatch(/1\s749,90\s€/);
    const tabs = screen.getAllByRole("tab");
    tabs[0].focus();
    await user.keyboard("{End}");
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: /Contrôles/ })).toHaveTextContent("Conforme : Les totaux déclarés suivent les lignes");
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByLabelText("XML").textContent).toContain("<ram:GrandTotalAmount>1749.90</ram:GrandTotalAmount>");
    expect(await violations(container)).toEqual([]);
  });

  it("invoice history: years, sorting and named downloads", async () => {
    const user = userEvent.setup();
    const onDownload = vi.fn();
    const { container } = render(
      <InvoiceHistory
        onDownload={onDownload}
        invoices={[
          { id: "1", number: "F-12", date: "2026-12-01", amount: 14700, status: "failed" },
          { id: "2", number: "F-11", date: "2026-11-01", amount: 14700, status: "paid" },
          { id: "3", number: "F-01", date: "2025-12-01", amount: 4900, status: "paid" },
        ]}
      />,
    );
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("columnheader", { name: /Date/ })).toHaveAttribute("aria-sort", "descending");
    await user.click(screen.getByRole("button", { name: "Télécharger la facture F-11" }));
    expect(onDownload).toHaveBeenCalledWith(expect.objectContaining({ number: "F-11" }));
    await user.click(screen.getByRole("button", { name: "Toutes" }));
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(await violations(container)).toEqual([]);
  });

  it("payment failure: retries listed, retry shows progress then the refusal", async () => {
    const user = userEvent.setup();
    let resolve!: (ok: boolean) => void;
    const { container } = render(
      <PaymentFailure
        amount={14700}
        plan="l'offre Équipe"
        failedAt="2026-12-01"
        reason="carte expirée"
        now={NOW}
        attempts={[
          { at: "2026-12-01", result: "failed" },
          { at: "2026-12-21", result: "pending" },
        ]}
        suspendAt="2026-12-28"
        onRetry={() => new Promise<boolean>((r) => (resolve = r))}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(container.textContent).toContain("dans 10 jours");
    await user.click(screen.getByRole("button", { name: "Réessayer maintenant" }));
    expect(screen.getByRole("button", { name: "Nouvelle tentative…" })).toHaveAttribute("aria-busy", "true");
    await act(async () => resolve(false));
    expect(screen.getByRole("status")).toHaveTextContent(/refuse encore/);
    expect(await violations(container)).toEqual([]);
  });

  it("file preview: tiles open a named dialog, arrows move, close returns", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FileGallery
        files={[
          { id: "1", name: "maison.webp", src: "/m.webp", alt: "Maison", size: 214000 },
          { id: "2", name: "notes.md", src: "#", text: "Bonjour" },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Ouvrir l'aperçu de maison\.webp/ }));
    const dialog = container.querySelector("dialog")!;
    expect(dialog).toHaveAttribute("open");
    expect(within(dialog).getByRole("heading", { name: "maison.webp" })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(within(dialog).getByRole("heading", { name: "notes.md" })).toBeInTheDocument();
    expect(within(dialog).getByText("Bonjour")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Fermer l'aperçu" }));
    expect(dialog).not.toHaveAttribute("open");
    expect(await violations(container)).toEqual([]);
  });

  it("support launcher: opens with unread count, sends on Enter, Escape returns focus", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const { container } = render(<SupportLauncher position="absolute" unread={2} messages={[{ id: "1", from: "team", text: "Bonjour", at: "2026-12-18T09:00:00" }]} onSend={onSend} articles={[{ id: "a", title: "Changer de carte", href: "#c" }]} />);
    const button = screen.getByRole("button", { name: "Ouvrir l'aide, 2 messages non lus" });
    await user.click(button);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await act(async () => new Promise((r) => requestAnimationFrame(r)));
    await user.type(screen.getByRole("textbox", { name: "Écris ton message…" }), "Une question{Enter}");
    expect(onSend).toHaveBeenCalledWith("Une question");
    await user.click(screen.getByRole("tab", { name: "Aide" }));
    expect(screen.getByRole("link", { name: /Changer de carte/ })).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Ouvrir l'aide" })).toHaveFocus();
  });

  it("review board: keys keep and discard, undo, piles and summary", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    const { container } = render(
      <ReviewBoard
        onDone={onDone}
        items={[
          { id: "a", title: "Fractions", body: "…" },
          { id: "b", title: "Dialogue", body: "…" },
        ]}
      />,
    );
    const board = screen.getByRole("group", { name: "Propositions à trier" });
    board.focus();
    await user.keyboard("r");
    expect(screen.getByRole("status")).toHaveTextContent("« Fractions » retenue");
    await user.keyboard("z");
    expect(screen.getByRole("status")).toHaveTextContent("Dernier choix annulé");
    await user.keyboard("{ArrowRight}");
    await user.keyboard("e");
    expect(within(screen.getByRole("region", { name: "Retenues" })).getByText("Fractions")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Écartées" })).getByText("Dialogue")).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledWith([
      { id: "a", decision: "keep" },
      { id: "b", decision: "discard" },
    ]);
    expect(await violations(container)).toEqual([]);
  });

  it("voice picker: radiogroup by arrows, one sample at a time", async () => {
    const user = userEvent.setup();
    const play = vi.fn().mockResolvedValue(undefined);
    window.HTMLMediaElement.prototype.play = play;
    const { container } = render(
      <VoicePicker
        voices={[
          { id: "a", name: "Claire", language: "Français", sample: "/a.mp3" },
          { id: "b", name: "Hugo", language: "Français", sample: "/b.mp3" },
        ]}
      />,
    );
    const claire = screen.getByRole("radio", { name: /Claire/ });
    expect(claire).toHaveAttribute("aria-checked", "true");
    claire.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: /Hugo/ })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("button", { name: "Écouter Claire" }));
    expect(screen.getByRole("button", { name: "Arrêter Claire" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Écouter Hugo" }));
    expect(screen.getByRole("button", { name: "Écouter Claire" })).toHaveAttribute("aria-pressed", "false");
    expect(play).toHaveBeenCalledTimes(2);
    expect(await violations(container)).toEqual([]);
  });

  it("image annotations: boxes and list share the selection, categories hide", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ImageAnnotations
        src="/m.webp"
        alt="Maison"
        categories={{ toit: { label: "Toiture", color: "var(--brand-2)" }, base: { label: "Structure", color: "var(--primary)" } }}
        annotations={[
          { id: "1", label: "Toit de chaume", category: "toit", box: { x: 0, y: 0, w: 50, h: 20 }, confidence: 0.97 },
          { id: "2", label: "Pilotis", category: "base", box: { x: 50, y: 40, w: 10, h: 30 }, note: "À surveiller." },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Pilotis, Structure" }));
    expect(screen.getByText("À surveiller.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Toiture/ }));
    expect(screen.queryByRole("button", { name: "Toit de chaume, Toiture" })).toBeNull();
    expect(screen.getByText("1 zone")).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });

  it("document registry: states from dates, urgent first, filter and versions", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DocumentRegistry
        now={NOW}
        onUpload={() => {}}
        documents={[
          { id: "a", name: "Assurance", category: "Assurance", filedAt: "2025-12-10", expiresAt: "2026-12-31", history: [{ version: "3", filedAt: "2024-12-12" }] },
          { id: "b", name: "Kbis", category: "Juridique", filedAt: "2026-06-15", expiresAt: "2026-12-15" },
          { id: "c", name: "Règlement", category: "Pédagogie", filedAt: "2025-09-01" },
        ]}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Kbis");
    expect(items[0]).toHaveTextContent("Expiré");
    expect(items[1]).toHaveTextContent("13 jours");
    await user.click(screen.getByRole("button", { name: "Voir les versions de Assurance" }));
    expect(screen.getByText("v3")).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Sans échéance/ }));
    expect(screen.queryByText("Kbis")).toBeNull();
    expect(screen.getByRole("button", { name: "Déposer une nouvelle version de Règlement" })).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });
});
