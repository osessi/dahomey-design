// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import folder from "@/registry/dahomey/ui/isometric/figures/folder";
import { AiDocumentBuilder } from "../ai-document-builder";
import { CallLog } from "../call-log";
import { ChipDiagram } from "../chip-diagram";
import { ContractDetail } from "../contract-detail";
import { DownloadProgress } from "../download-progress";
import { EmailComposer, EmailHistory } from "../email-composer";
import { EmptyState } from "../empty-state";
import { EntryCard, EntrySearch, type Entry } from "../entry-card";
import { MediaLibrary } from "../media-library";
import { MessageTemplates, type MessageTemplate } from "../message-templates";
import { MrrChart } from "../mrr-chart";
import { NewBadge } from "../new-badge";
import { OutlineText } from "../outline-text";
import { ProgressReport } from "../progress-report";
import { RoomingBoard } from "../rooming-board";
import { StoryTray, StoryViewer } from "../stories";
import { TracePlayer } from "../trace-player";
import { TransferBoard } from "../transfer-board";
import { TrialExtension } from "../trial-extension";
import { WorkflowBuilder, type WorkflowNode } from "../workflow-builder";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

let reduced = false;
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((q: string) => ({
    matches: q.includes("reduce") ? reduced : false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  Element.prototype.scrollTo = function () {} as typeof Element.prototype.scrollTo;
});
afterEach(() => {
  cleanup();
  reduced = false;
  vi.useRealTimers();
});

describe("details", () => {
  it("new badge shows before its date and retires after it", async () => {
    const { container, rerender } = render(<NewBadge until="2027-01-01" now="2026-12-18" />);
    expect(screen.getByText("Nouveau")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
    rerender(<NewBadge until="2027-01-01" now="2027-01-02" />);
    expect(screen.queryByText("Nouveau")).toBeNull();
  });

  it("new badge's dash does not run under reduced motion", () => {
    reduced = true;
    const { container } = render(<NewBadge until="2099-01-01" />);
    expect(container.querySelector("animate")).toBeNull();
  });

  it("outline text reads once, its fill hidden", async () => {
    const { container } = render(<OutlineText as="h2">Abomey</OutlineText>);
    expect(screen.getByRole("heading", { name: "Abomey" })).toBeTruthy();
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1);
    expect(await violations(container)).toEqual([]);
  });

  it("download rows are named progressbars with their actions", async () => {
    const onPause = vi.fn();
    const { container } = render(
      <DownloadProgress
        onPause={onPause}
        onCancel={() => {}}
        onOpen={() => {}}
        items={[
          { id: "a", name: "rapport.pdf", size: 1000, received: 250, rate: 50, state: "running" },
          { id: "b", name: "photos.zip", size: 1000, received: 1000, state: "done" },
        ]}
      />,
    );
    const bars = screen.getAllByRole("progressbar");
    expect(bars[0].getAttribute("aria-valuenow")).toBe("25");
    fireEvent.click(screen.getByRole("button", { name: "Mettre en pause : rapport.pdf" }));
    expect(onPause).toHaveBeenCalledWith("a");
    expect(screen.getByRole("button", { name: "Ouvrir" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("empty state names itself by its title and hides its figure", async () => {
    const onClick = vi.fn();
    const { container } = render(<EmptyState figure={folder} title="Aucun document" description="Dépose tes fichiers." primary={{ label: "Nouveau dossier", onClick }} shortcut="N" />);
    expect(screen.getByRole("heading", { name: "Aucun document" })).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Nouveau dossier/ }));
    expect(onClick).toHaveBeenCalled();
    expect(await violations(container)).toEqual([]);
  });

  it("chip diagram is a named image with its links in words", async () => {
    const { container } = render(<ChipDiagram chip="Moteur" inputs={["Agenda", "Paiements"]} outputs={["Factures"]} label="Le moteur et ses liaisons" />);
    expect(screen.getByRole("img", { name: "Le moteur et ses liaisons" })).toBeTruthy();
    expect(container.querySelector("figcaption")?.textContent).toContain("Agenda, Paiements → Moteur → Factures");
    expect(await violations(container)).toEqual([]);
  });

  const ENTRIES: Entry[] = [
    { id: "filet", term: "Filet", kind: "n. m.", senses: [{ text: "Trait fin." }], related: ["chasse"] },
    { id: "chasse", term: "Chasse", senses: [{ text: "Largeur d'un caractère." }] },
    { id: "crenage", term: "Crénage", senses: [{ text: "Espace entre deux lettres." }] },
  ];

  it("entry search waits, ignores accents and picks with the keyboard", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onSelect = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { container } = render(<EntrySearch entries={ENTRIES} onSelect={onSelect} debounce={200} />);
    const box = screen.getByRole("combobox");
    await user.type(box, "cren");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([expect.stringContaining("Crénage")]);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("crenage");
    expect(await violations(container)).toEqual([]);
  });

  it("entry card is a named article whose related words open", async () => {
    const onSelect = vi.fn();
    const { container } = render(<EntryCard entry={ENTRIES[0]} entries={ENTRIES} onSelect={onSelect} />);
    expect(screen.getByRole("article", { name: "Filet" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Chasse" }));
    expect(onSelect).toHaveBeenCalledWith("chasse");
    expect(await violations(container)).toEqual([]);
  });

  const STORIES = [
    { id: "a", author: "Awa Mensah", slides: [{ src: "/a.webp", alt: "Une pirogue" }, { src: "/b.webp", alt: "Le lac" }] },
    { id: "b", author: "Koffi Agbodjan", slides: [{ src: "/c.webp", alt: "Un métier à tisser" }] },
  ];

  it("story viewer moves with the arrows and closes on Escape", async () => {
    reduced = true;
    const onClose = vi.fn();
    const { container } = render(<StoryViewer stories={STORIES} onClose={onClose} />);
    const viewer = screen.getByRole("group", { name: "Awa Mensah, 1 sur 2" });
    expect(screen.getByRole("img", { name: "Une pirogue" })).toBeTruthy();
    fireEvent.keyDown(viewer, { key: "ArrowRight" });
    expect(screen.getByRole("img", { name: "Le lac" })).toBeTruthy();
    fireEvent.keyDown(viewer, { key: "ArrowRight" });
    expect(screen.getByRole("group", { name: "Koffi Agbodjan, 1 sur 1" })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("group"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
    expect(await violations(container)).toEqual([]);
  });

  it("story tray says how many are new", async () => {
    const onOpen = vi.fn();
    const { container } = render(<StoryTray stories={STORIES} seen={{ a: 1 }} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: "Awa Mensah : 1 nouvelle" }));
    expect(onOpen).toHaveBeenCalledWith(0);
    expect(await violations(container)).toEqual([]);
  });
});

describe("app screens", () => {
  it("trace player shows the finished run under reduced motion and scrubs", async () => {
    reduced = true;
    const { container } = render(
      <TracePlayer
        title="Devis"
        steps={[
          { id: "1", kind: "model", title: "Comprendre", start: 0, duration: 500, output: "ok" },
          { id: "2", kind: "tool", title: "Chercher", start: 500, duration: 500, depth: 1 },
        ]}
      />,
    );
    expect(screen.getAllByText(/terminé/)).toHaveLength(2);
    fireEvent.change(screen.getByRole("slider", { name: "Position dans l'exécution" }), { target: { value: "250" } });
    expect(screen.getByText(/en cours/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Chercher/ }));
    expect(screen.getByRole("button", { name: /Chercher/ }).getAttribute("aria-pressed")).toBe("true");
    expect(await violations(container)).toEqual([]);
  });

  it("MRR chart follows the arrow keys", async () => {
    const { container } = render(
      <MrrChart
        start={100_000}
        months={[
          { month: "Janv.", added: 20_000, expansion: 0, contraction: 0, churned: 10_000 },
          { month: "Févr.", added: 5_000, expansion: 0, contraction: 0, churned: 0 },
        ]}
      />,
    );
    const chart = screen.getByRole("group", { name: /Courbe du revenu/ });
    expect(screen.getByText(/Février|Févr\./, { selector: "p" })).toBeTruthy();
    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    expect(screen.getByText(/Janv\./, { selector: "p" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("trial extension skips choices past the ceiling and confirms", async () => {
    const onExtend = vi.fn();
    const { container } = render(<TrialExtension account="Atelier Nima" endsAt="2026-12-21T12:00:00" now="2026-12-18T12:00:00" maxExtraDays={30} history={[{ days: 7, reason: "Démo", at: "2 déc." }]} onExtend={onExtend} />);
    const radios = screen.getAllByRole("radio");
    expect(radios[2].getAttribute("aria-disabled")).toBe("true");
    fireEvent.keyDown(radios[0], { key: "ArrowRight" });
    expect(radios[1].getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(radios[1], { key: "ArrowRight" });
    expect(radios[0].getAttribute("aria-checked")).toBe("true");
    expect(await violations(container)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Prolonger" }));
    expect(onExtend).toHaveBeenCalledWith(expect.objectContaining({ days: 7 }));
    expect(screen.getByRole("status").textContent).toMatch(/28 décembre 2026/);
  });

  it("progress report is a table with words for trends", async () => {
    const { container } = render(<ProgressReport pupil="Awa Mensah" period="T2" subjects={[{ name: "Maths", scores: [11, 14], average: 12, skills: [{ name: "Calcul", level: 0.8 }] }]} attendance={{ absences: 0 }} />);
    expect(screen.getByRole("rowheader", { name: /Maths/ })).toBeTruthy();
    expect(screen.getByText(/en hausse/)).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("rooming board places by pick then place, refuses a full room, announces", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <RoomingBoard
        guests={[
          { id: "a", name: "Awa Mensah" },
          { id: "b", name: "Koffi Agbodjan" },
        ]}
        rooms={[{ id: "r1", name: "Chambre 101", beds: 1 }]}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Awa Mensah/ }));
    fireEvent.click(screen.getByRole("button", { name: "Placer ici : Chambre 101" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ r1: ["a"] });
    expect(screen.getByText("Awa Mensah placé dans Chambre 101")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Koffi Agbodjan/ }));
    expect((screen.getByRole("button", { name: "Chambre 101 : Chambre complète" }) as HTMLButtonElement).disabled).toBe(true);
    expect(await violations(container)).toEqual([]);
  });

  it("transfer board re-plans when the wait changes", async () => {
    const { container } = render(
      <TransferBoard
        defaultWait={20}
        waits={[20, 60]}
        arrivals={[
          { id: "1", name: "A", at: 420 },
          { id: "2", name: "B", at: 450 },
        ]}
      />,
    );
    expect(screen.getByText(/2 navettes/)).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "60 min" }));
    expect(screen.getByText(/1 navette ·/)).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("message templates insert a variable and flag an unknown one", async () => {
    function Harness() {
      const [templates, setTemplates] = React.useState<MessageTemplate[]>([{ id: "t", name: "Rappel", channel: "sms", body: "Bonjour {{inconnu}}" }]);
      return <MessageTemplates templates={templates} onChange={setTemplates} variables={[{ key: "prenom", label: "Prénom", sample: "Awa" }]} />;
    }
    const { container } = render(<Harness />);
    expect(screen.getByRole("alert").textContent).toContain("inconnu");
    fireEvent.click(screen.getByRole("button", { name: "+ Prénom" }));
    expect((screen.getByLabelText("Message") as HTMLTextAreaElement).value).toContain("{{prenom}}");
    expect(screen.getByText(/caractères · 1 SMS/)).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("e-mail composer turns typed addresses into chips and sends", async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<EmailComposer templates={[{ id: "t", name: "Bienvenue", subject: "Bonjour {{prenom}}", body: "Corps" }]} values={{ prenom: "Awa" }} onSend={onSend} />);
    const to = screen.getByLabelText("À");
    await user.type(to, "awa@exemple.bj,");
    expect(screen.getByRole("button", { name: "Retirer awa@exemple.bj" })).toBeTruthy();
    await user.type(to, "pas-une-adresse{Enter}");
    expect(to.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(screen.getByRole("combobox", { name: "Modèle" }), { target: { value: "t" } });
    expect((screen.getByLabelText("Objet") as HTMLInputElement).value).toBe("Bonjour Awa");
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("button", { name: /Envoyer/ }));
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ to: ["awa@exemple.bj"], subject: "Bonjour Awa", sendAt: null }));
    expect(await screen.findByRole("status")).toBeTruthy();
  });

  it("e-mail history says each status in words", async () => {
    const { container } = render(<EmailHistory items={[{ id: "1", to: "a@b.bj", subject: "S", at: "hier", status: "bounced" }]} />);
    expect(screen.getByText("Rejeté")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("media library selects with Space and moves with arrows", async () => {
    const onInsert = vi.fn();
    const { container } = render(
      <MediaLibrary
        onInsert={onInsert}
        items={[
          { id: "a", name: "a.webp", kind: "image", src: "/a.webp", alt: "A", size: 1000 },
          { id: "b", name: "b.webp", kind: "image", src: "/b.webp", size: 1000 },
          { id: "c", name: "c.pdf", kind: "document", size: 1000 },
        ]}
      />,
    );
    const options = screen.getAllByRole("option");
    options[0].focus();
    fireEvent.keyDown(options[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(options[1]);
    fireEvent.keyDown(options[1], { key: " " });
    expect(options[1].getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText(/Décris l'image/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Insérer" }));
    expect(onInsert).toHaveBeenCalledWith(["b"]);
    fireEvent.click(screen.getByRole("button", { name: "Documents" }));
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(await violations(container)).toEqual([]);
  });

  it("call log jumps to a turn and filters missed calls", async () => {
    const { container } = render(
      <CallLog
        calls={[
          {
            id: "1",
            contact: "Inès Dossou",
            direction: "in",
            when: "09:42",
            duration: 60,
            transcript: [
              { at: 0, speaker: "agent", text: "Bonjour" },
              { at: 20, speaker: "caller", text: "Un rendez-vous" },
            ],
          },
          { id: "2", contact: "Marc Houngbo", direction: "missed", when: "09:15", duration: 0 },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "00:20" }));
    const turns = within(screen.getByRole("list", { name: "Transcription" })).getAllByRole("listitem");
    expect(turns[1].getAttribute("aria-current")).toBe("true");
    expect(await violations(container)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Manqués" }));
    expect(screen.queryByRole("button", { name: /Inès Dossou/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Marc Houngbo/ })).toBeTruthy();
  });

  it("workflow builder adds, moves and removes steps from the keyboard", async () => {
    const modules = [
      { id: "start", category: "Déclencheurs", title: "Inscription", trigger: true },
      { id: "mail", category: "Messages", title: "E-mail", fields: [{ key: "t", label: "Modèle", type: "text" as const }] },
      { id: "wait", category: "Logique", title: "Attendre" },
    ];
    function Harness() {
      const [nodes, setNodes] = React.useState<WorkflowNode[]>([
        { id: "a", module: "start", config: {} },
        { id: "b", module: "mail", config: {} },
      ]);
      return <WorkflowBuilder modules={modules} nodes={nodes} onChange={setNodes} />;
    }
    const { container } = render(<Harness />);
    expect(screen.getByRole("button", { name: /E-mail, 1 réglage à compléter/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ajouter une étape après l'étape 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Attendre" }));
    const flow = screen.getByRole("list", { name: "Étapes de l'automatisation" });
    expect(within(flow).getAllByRole("button", { name: /^(Déclencheur|Étape)/ }).map((b) => b.querySelector("[data-title]")?.textContent)).toEqual(["Inscription", "E-mail", "Attendre"]);
    const wait = screen.getByRole("button", { name: /Attendre, Prête/ });
    fireEvent.keyDown(wait, { key: "ArrowUp", altKey: true });
    expect(within(flow).getAllByRole("button", { name: /^(Déclencheur|Étape)/ })[1].textContent).toContain("Attendre");
    fireEvent.keyDown(screen.getByRole("button", { name: /Attendre, Prête/ }), { key: "Delete" });
    expect(screen.queryByRole("button", { name: /Attendre, Prête/ })).toBeNull();
    expect(screen.getByText("Attendre supprimée")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("contract detail says the next visit and what is not covered", async () => {
    const onRenew = vi.fn();
    const { container } = render(
      <ContractDetail
        now="2026-12-18"
        onRenew={onRenew}
        contract={{
          number: "CT-1",
          client: "Hôtel du Lac",
          subject: "Climatisation",
          start: "2026-02-01",
          end: "2027-01-31",
          price: 18_000,
          period: "month",
          services: [{ label: "Pièces", included: false }],
          visits: [
            { date: "2026-05-14", label: "Printemps", status: "done" },
            { date: "2027-01-21", label: "Bilan", status: "planned" },
          ],
        }}
      />,
    );
    expect(screen.getByRole("article", { name: "Climatisation" })).toBeTruthy();
    expect(screen.getByText("À renouveler")).toBeTruthy();
    expect(screen.getByText("Prochaine visite")).toBeTruthy();
    expect(screen.getByText(/non couvert/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Renouveler" }));
    expect(onRenew).toHaveBeenCalled();
    expect(await violations(container)).toEqual([]);
  });

  it("AI document builder follows its tick and hands back the document", async () => {
    const onCreate = vi.fn();
    const doc = { kind: "Devis", number: "D-1", client: "Lycée", taxRate: 0.18, lines: [{ label: "Chaise", quantity: 2, unit: 1000 }] };
    const { container, rerender } = render(<AiDocumentBuilder prompt="Un devis" steps={["Lire", "Chercher", "Calculer"]} document={doc} tick={0} onCreate={onCreate} />);
    expect(screen.queryByText("Chaise")).toBeNull();
    rerender(<AiDocumentBuilder prompt="Un devis" steps={["Lire", "Chercher", "Calculer"]} document={doc} tick={3} onCreate={onCreate} />);
    expect(screen.getByText("Chaise")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Créer le document" }));
    expect(onCreate).toHaveBeenCalledWith(doc);
    expect(await violations(container)).toEqual([]);
  });
});
