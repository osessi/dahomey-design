// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { PRIVATE_NAMES } from "@/lib/test/private-names";
import { LOT17_1_ITEMS } from "@/lib/refined/items-lot17-1";
import { AccountingExport } from "../accounting-export";
import { CardGrid } from "../card-grid";
import { ChoiceCards } from "../choice-cards";
import { EligibilityCheck } from "../eligibility-check";
import { EmojiReactions } from "../emoji-reactions";
import { EntityGraph } from "../entity-graph";
import { FeatureCard } from "../feature-illustrations";
import { Gantt, type GanttTask } from "../gantt";
import { LegalPage } from "../legal-page";
import { MobileTabBar } from "../mobile-tab-bar";
import { Nudge } from "../nudge";
import { PhotoGallery } from "../photo-gallery";
import { RadialMenu } from "../radial-menu";
import { RecordDrawer } from "../record-drawer";
import { ScrollTiltScreen } from "../scroll-tilt-screen";
import { SegmentSpotlight } from "../segment-spotlight";
import { SplitEditor } from "../split-editor";
import { SprintPanel } from "../sprint-panel";
import { StrokeHighlight } from "../stroke-highlight";
import { TextFlip } from "../text-flip";
import { ToolFunnel } from "../tool-funnel";
import { UsageCaps } from "../usage-caps";
import { VoicePicker } from "../voice-picker";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
const icon = <svg aria-hidden="true" />;

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.scrollTo ??= (() => {}) as typeof Element.prototype.scrollTo;
});
afterEach(cleanup);

describe("navigation", () => {
  it("radial menu opens on its trigger, moves with arrows and closes on Escape", async () => {
    const user = userEvent.setup();
    const pick = vi.fn();
    const { container } = render(<RadialMenu label="Créer" actions={[{ label: "Note", icon, onSelect: pick }, { label: "Tâche", icon }]} />);
    const trigger = screen.getByRole("button", { name: "Créer" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const items = screen.getAllByRole("menuitem");
    expect(items).toHaveLength(2);
    await waitFor(() => expect(document.activeElement).toBe(items[0]));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(items[1]);
    await user.keyboard("{Escape}");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
    expect(await violations(container)).toEqual([]);
  });

  it("mobile tab bar marks the current tab and opens its action menu", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(
      <MobileTabBar
        haptics={false}
        onValueChange={change}
        items={[
          { id: "a", label: "Accueil", icon },
          { id: "b", label: "Commandes", icon, badge: 3 },
        ]}
        actions={[{ label: "Nouvelle commande", icon }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Accueil" }).getAttribute("aria-current")).toBe("page");
    await user.click(screen.getByRole("button", { name: "Commandes, 3" }));
    expect(change).toHaveBeenCalledWith("b");
    await user.click(screen.getByRole("button", { name: "Créer" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Nouvelle commande" })));
    expect(await violations(container)).toEqual([]);
  });
});

describe("banners and sections", () => {
  it("nudge is a status that folds away and calls back", async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(
      <Nudge count={3} onDismiss={done} action={{ label: "Relancer" }}>
        apprenants n&apos;ont pas signé.
      </Nudge>,
    );
    expect(screen.getByRole("status").textContent).toContain("apprenants");
    fireEvent.click(screen.getByRole("button", { name: "Masquer" }));
    act(() => vi.advanceTimersByTime(400));
    expect(done).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("legal page: one h1, numbered sections, contents with anchors", async () => {
    const { container } = render(
      <LegalPage title="Confidentialité" updatedAt="2026-12-03" updateHash={false} sections={[{ id: "a", title: "Données", content: <p>Texte.</p> }, { id: "b", title: "Droits", content: <p>Texte.</p> }]} />,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(screen.getAllByRole("navigation", { name: "Sommaire" }).length).toBeGreaterThan(0);
    expect(container.querySelector('a[href="#b"]')).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("tool funnel reads as lanes of named tools and a card", async () => {
    const { container } = render(<ToolFunnel lanes={[{ label: "Ventes", marks: [{ name: "Tableur", icon }] }, { label: "Équipe", marks: [{ name: "Agenda", icon }] }]} target={{ name: "Ton espace" }} />);
    expect(screen.getByRole("list", { name: "Ventes" })).toBeTruthy();
    expect(screen.getByText("Tableur")).toBeTruthy();
    expect(screen.getByText("Ton espace")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("segment spotlight is a tab list driven by arrows", async () => {
    const user = userEvent.setup();
    const seg = (id: string) => ({ id, label: id.toUpperCase(), title: `Titre ${id}`, image: { src: "/x.webp", alt: id }, quote: { text: "Bien.", name: "Awa Mensah" } });
    const { container } = render(<SegmentSpotlight segments={[seg("a"), seg("b")]} />);
    await user.click(screen.getByRole("tab", { name: /A/ }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /B/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toContain("Titre b");
    expect(await violations(container)).toEqual([]);
  });

  it("scroll tilt screen shows its heading and content", () => {
    render(
      <ScrollTiltScreen heading={<h2>Titre</h2>}>
        <p>Écran</p>
      </ScrollTiltScreen>,
    );
    expect(screen.getByRole("heading", { name: "Titre" })).toBeTruthy();
    expect(screen.getByText("Écran")).toBeTruthy();
  });

  it("eligibility check walks the questions and gives the reasons", async () => {
    const user = userEvent.setup();
    const done = vi.fn();
    const { container } = render(
      <EligibilityCheck
        onComplete={done}
        questions={[
          { id: "a", text: "Salarié ?", expect: true, reason: "Réservé aux salariés." },
          { id: "b", text: "Déjà aidé ?", expect: false, reason: "Une fois par an." },
        ]}
      />,
    );
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("button", { name: /Non/ }));
    await screen.findByText("Déjà aidé ?");
    await user.click(screen.getByRole("button", { name: /Non/ }));
    const verdict = await screen.findByRole("status");
    expect(verdict.textContent).toContain("Réservé aux salariés.");
    expect(done).toHaveBeenCalledWith(false, { a: false, b: false });
  });

  it("feature card: the scene is decorative, the text carries the meaning", async () => {
    const { container } = render(<FeatureCard kind="release" title="De l'idée à la mise en ligne" text="Relecture et tests." />);
    expect(container.querySelector(".fi-scene")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("heading", { name: "De l'idée à la mise en ligne" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });
});

describe("display", () => {
  const cards = [
    { id: "a", title: "Ganvié", category: "Reportage", image: { src: "/a.webp", alt: "Lac" }, description: "Texte" },
    { id: "b", title: "Kente", category: "Artisanat", image: { src: "/b.webp", alt: "Tissu" } },
  ];

  it("card grid filters and opens a preview", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardGrid cards={cards} />);
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("button", { name: /^Artisanat/ }));
    expect(screen.queryByText("Ganvié")).toBeNull();
    await user.click(screen.getByRole("button", { name: /Kente/ }));
    expect(container.querySelector("dialog")?.hasAttribute("open")).toBe(true);
    expect(within(container.querySelector("dialog")!).getByRole("heading", { name: "Kente" })).toBeTruthy();
  });

  it("photo gallery switches albums and opens the viewer", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PhotoGallery
        albums={[
          { id: "x", label: "Avant", photos: [{ src: "/1.webp", alt: "Mur nu" }] },
          { id: "y", label: "Après", photos: [{ src: "/2.webp", alt: "Mur peint" }, { src: "/3.webp", alt: "Porte" }] },
        ]}
      />,
    );
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("tab", { name: /Après/ }));
    await user.click(screen.getByRole("button", { name: "Agrandir : Porte" }));
    expect(container.querySelector("dialog")?.hasAttribute("open")).toBe(true);
    expect(screen.getByText(/2 \/ 2/)).toBeTruthy();
  });

  it("text flip gives every word to assistive tech", () => {
    render(<TextFlip words={["rapides", "lisibles"]} />);
    expect(screen.getByText("rapides, lisibles")).toBeTruthy();
  });

  it("stroke highlight keeps the words and can be a mark", () => {
    const { container } = render(
      <StrokeHighlight kind="marker" as="mark">
        important
      </StrokeHighlight>,
    );
    expect(container.querySelector("mark")?.textContent).toBe("important");
  });

  it("choice cards are real radios or checkboxes", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(
      <ChoiceCards legend="Pour qui ?" onValueChange={change} options={[{ value: "a", title: "Moi", description: "Seul" }, { value: "b", title: "Équipe" }]} />,
    );
    await user.click(screen.getByRole("radio", { name: /Équipe/ }));
    expect(change).toHaveBeenCalledWith(["b"]);
    expect(await violations(container)).toEqual([]);
    cleanup();
    render(<ChoiceCards legend="Quoi ?" multiple defaultValue={["a"]} options={[{ value: "a", title: "Ventes" }, { value: "b", title: "Stock" }]} />);
    await user.click(screen.getByRole("checkbox", { name: /Stock/ }));
    expect(screen.getAllByRole("checkbox").filter((c) => (c as HTMLInputElement).checked)).toHaveLength(2);
  });
});

describe("tools", () => {
  it("gantt moves a bar with the arrows and announces it", async () => {
    const change = vi.fn();
    const tasks: GanttTask[] = [{ id: "a", name: "Cadrage", start: "2026-12-14", end: "2026-12-18" }];
    const { container } = render(<Gantt defaultTasks={tasks} onTasksChange={change} today="2026-12-16" />);
    const bar = screen.getByRole("button", { name: /Cadrage, du 2026-12-14/ });
    fireEvent.keyDown(bar, { key: "ArrowRight" });
    expect(change.mock.calls[0][0][0]).toMatchObject({ start: "2026-12-15", end: "2026-12-19" });
    fireEvent.keyDown(screen.getByRole("button", { name: /Cadrage/ }), { key: "ArrowRight", shiftKey: true });
    expect(change.mock.calls[1][0][0]).toMatchObject({ start: "2026-12-15", end: "2026-12-20" });
    expect(await violations(container)).toEqual([]);
  });

  it("sprint panel switches sprint", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SprintPanel
        sprints={[
          { id: "a", name: "Sprint 12", start: "2026-12-07", end: "2026-12-20", status: "active", scope: 10, remaining: [10, 8] },
          { id: "b", name: "Sprint 11", start: "2026-11-23", end: "2026-12-06", status: "done", scope: 8, remaining: [8, 0] },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Sprint 12" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Sprint 11/ }));
    expect(screen.getByRole("heading", { name: "Sprint 11" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("record drawer shows the record and adds a note with Ctrl+Enter", async () => {
    const user = userEvent.setup();
    const note = vi.fn();
    const stage = vi.fn();
    render(
      <RecordDrawer
        open
        onOpenChange={() => {}}
        onAddNote={note}
        onStageChange={stage}
        stages={[{ id: "new", label: "Nouveau" }, { id: "won", label: "Gagné" }]}
        record={{ name: "Awa Mensah", company: "Agbo", stage: "new", activity: [{ id: "1", kind: "call", text: "Premier appel", at: "hier" }] }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Awa Mensah" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nouveau" }).getAttribute("aria-current")).toBe("step");
    await user.click(screen.getByRole("button", { name: "Gagné" }));
    expect(stage).toHaveBeenCalledWith("won");
    await user.type(screen.getByRole("textbox", { name: "Note" }), "Rappeler lundi");
    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(note).toHaveBeenCalledWith("Rappeler lundi");
  });

  it("entity graph chooses a node from the keyboard and lists its links", async () => {
    const { container } = render(
      <EntityGraph
        types={[{ id: "p", label: "Personnes" }, { id: "o", label: "Organisations", tone: "brand-2" }]}
        nodes={[
          { id: "awa", label: "Awa", type: "p" },
          { id: "agbo", label: "Agbo", type: "o" },
        ]}
        links={[{ source: "awa", target: "agbo", label: "dirige" }]}
      />,
    );
    const node = screen.getByRole("button", { name: /Awa, Personnes, 1 lien/ });
    fireEvent.keyDown(node, { key: "Enter" });
    expect(node.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: /Agbo dirige/ })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("accounting export builds the file for the chosen period", async () => {
    const user = userEvent.setup();
    const out = vi.fn();
    const { container } = render(
      <AccountingExport
        onExport={out}
        entries={[
          { date: "2026-11-03", journal: "VT", number: "1", account: "411000", label: "F-1", debit: 1000, credit: 0 },
          { date: "2026-11-03", journal: "VT", number: "1", account: "706000", label: "F-1", debit: 0, credit: 1000 },
        ]}
      />,
    );
    expect(screen.getByText(/s'équilibrent/)).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: /FEC/ }));
    await user.click(screen.getByRole("button", { name: /Télécharger/ }));
    expect(out.mock.calls[0][0]).toMatchObject({ format: "fec", period: "2026-11", name: "FEC-2026-11.txt" });
    expect(await violations(container)).toEqual([]);
  });

  it("usage caps write the status and change the cap by steps", async () => {
    const user = userEvent.setup();
    const cap = vi.fn();
    const { container } = render(<UsageCaps dayOfMonth={10} daysInMonth={30} onCapChange={cap} rows={[{ id: "a", label: "Assistant", spent: 9000, cap: 10000 }]} />);
    expect(screen.getByText("Plus de 80 %")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Monter le plafond de Assistant" }));
    expect(cap).toHaveBeenCalledWith("a", 11000);
    expect(await violations(container)).toEqual([]);
  });

  it("emoji reactions toggle and the picker searches and picks", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(<EmojiReactions onValueChange={change} defaultValue={[{ emoji: "👍", count: 2, people: ["Awa", "Koffi"] }]} />);
    await user.click(screen.getByRole("button", { name: /Awa et Koffi/ }));
    expect(change.mock.calls[0][0][0]).toMatchObject({ count: 3, mine: true });
    await user.click(screen.getByRole("button", { name: "Ajouter une réaction" }));
    const search = screen.getByRole("searchbox", { name: "Chercher un emoji" });
    expect(document.activeElement).toBe(search);
    await user.type(search, "fusee");
    await user.keyboard("{Enter}");
    expect(change.mock.calls.at(-1)![0].map((r: { emoji: string }) => r.emoji)).toContain("🚀");
    expect(await violations(container)).toEqual([]);
  });

  it("voice picker keeps choosing apart from listening", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(<VoicePicker onValueChange={change} voices={[{ id: "a", name: "Nadia", src: "/a.mp3" }, { id: "b", name: "Jules", src: "/b.mp3" }]} />);
    expect(screen.getByRole("button", { name: "Écouter Jules" })).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: /Jules/ }));
    expect(change).toHaveBeenCalledWith("b");
    expect(await violations(container)).toEqual([]);
  });

  it("split editor renders the preview and wraps a selection with Ctrl+B", async () => {
    const change = vi.fn();
    const { container } = render(<SplitEditor defaultValue={"# Titre\n\nun mot"} onValueChange={change} />);
    expect(screen.getByRole("heading", { name: "Titre" })).toBeTruthy();
    const area = screen.getByRole("textbox", { name: "Contenu de l'article" }) as HTMLTextAreaElement;
    area.setSelectionRange(12, 15);
    fireEvent.keyDown(area, { key: "b", ctrlKey: true });
    expect(change).toHaveBeenCalledWith("# Titre\n\nun **mot**");
    expect(container.querySelector("script, iframe")).toBeNull();
    expect(await violations(container)).toEqual([]);
  });
});

describe("lot 17, part 1: content", () => {
  it("names no private project in shipped code, demos or docs", () => {
    const files = [
      ...LOT17_1_ITEMS.map((i) => `registry/dahomey/ui/refined/${i.slug}.tsx`),
      "lib/refined/items-lot17-1.ts",
      "components/refined/refined-demos-lot17-1.tsx",
      "registry-refined.json",
    ];
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(PRIVATE_NAMES);
  });
});
