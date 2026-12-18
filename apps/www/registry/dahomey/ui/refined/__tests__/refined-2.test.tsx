// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

vi.mock("lenis", () => {
  const made: unknown[] = [];
  class Lenis {
    destroyed = false;
    constructor(options: unknown) {
      made.push(options);
    }
    scrollTo = vi.fn();
    destroy() {
      this.destroyed = true;
    }
  }
  return { default: Lenis, made };
});

import { ActivityFeed } from "../activity-feed";
import { AiIsland } from "../ai-island";
import { ArticleCard, ArticleReader, BlogIndex, type Article } from "../blog-kit";
import { CancelFlow } from "../cancel-flow";
import { CardFan } from "../card-fan";
import { CreditPacks } from "../credit-packs";
import { CursorMaskReveal } from "../cursor-mask-reveal";
import { DeviceFrame } from "../device-frame";
import { FileManager } from "../file-manager";
import { FloatingContact } from "../floating-contact";
import { LoyaltyCard } from "../loyalty-card";
import { OrgChart } from "../org-chart";
import { PipelineBar } from "../pipeline-bar";
import { PlanPicker } from "../plan-picker";
import { PublicSchedule } from "../public-schedule";
import { ReferralCard } from "../referral-card";
import { ReviewList, StarRating, Stars } from "../review-stars";
import { SmoothScroll, useSmoothScroll } from "../smooth-scroll";
import { StepTimeline } from "../step-timeline";
import { TextHoverOutline } from "../text-hover-outline";
import { VideoRoom } from "../video-room";

// The few DOM matchers these tests need (jest-dom is not a dependency here).
expect.extend({
  toHaveAttribute(el: Element, name: string, value?: string) {
    const actual = el.getAttribute(name);
    const pass = value === undefined ? actual !== null : actual === value;
    return { pass, message: () => `expected ${name}=${JSON.stringify(value)}, got ${JSON.stringify(actual)}` };
  },
  toBeDisabled(el: Element) {
    const pass = (el as HTMLButtonElement).disabled === true;
    return { pass, message: () => `expected ${el.outerHTML.slice(0, 80)} to be disabled` };
  },
  toBeVisible(el: Element) {
    const pass = !el.closest("[hidden]");
    return { pass, message: () => "expected the element to be visible" };
  },
});
declare module "vitest" {
  interface Assertion {
    toHaveAttribute(name: string, value?: string): void;
    toBeDisabled(): void;
    toBeVisible(): void;
  }
}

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
  Element.prototype.scrollIntoView ??= function () {};
});
afterEach(() => {
  cleanup();
  reduced = false;
});

describe("site pieces", () => {
  it("floating contact opens on the first channel, says availability and closes on Escape", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FloatingContact
        person="Awa Houngbo"
        now={new Date(2026, 11, 19, 12)}
        hours={{ days: [1, 2, 3, 4, 5], from: "08:30", to: "18:00" }}
        channels={[
          { label: "E-mail", href: "mailto:a@b.bj" },
          { label: "Téléphone", href: "tel:+229" },
        ]}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Nous écrire" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Absent · retour lundi à 08:30")).toBeTruthy();
    await act(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /E-mail/ }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /Téléphone/ }));
    expect(await violations(container)).toEqual([]);
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);
  });

  it("smooth scroll starts Lenis, and not at all under reduced motion", async () => {
    const lenis = (await import("lenis")) as unknown as { made: unknown[] };
    const Probe = () => <span data-testid="smooth">{String(useSmoothScroll().smooth)}</span>;
    const before = lenis.made.length;
    const { unmount } = render(
      <SmoothScroll>
        <Probe />
      </SmoothScroll>,
    );
    expect(lenis.made.length).toBe(before + 1);
    expect(screen.getByTestId("smooth").textContent).toBe("true");
    unmount();
    reduced = true;
    render(
      <SmoothScroll>
        <Probe />
      </SmoothScroll>,
    );
    expect(lenis.made.length).toBe(before + 1);
    expect(screen.getByTestId("smooth").textContent).toBe("false");
  });

  const articles: Article[] = [
    { slug: "a", href: "#a", title: "Le métier à tisser", excerpt: "Une grille.", category: "Artisanat", author: "Mariam Sossou", date: "2026-12-12", image: { src: "/a.webp", alt: "Un métier" } },
    { slug: "b", href: "#b", title: "Lire une fresque", excerpt: "Couleurs.", category: "Patrimoine", author: "Koffi Adjovi", date: "2026-12-05" },
    { slug: "c", href: "#c", title: "Le lac", excerpt: "L'eau.", category: "Voyage", author: "Awa Houngbo", date: "2026-11-28", minutes: 9 },
  ];

  it("blog index filters by section and cards are single named links", async () => {
    const user = userEvent.setup();
    const { container } = render(<BlogIndex articles={articles} title="Le journal" />);
    expect(screen.getByRole("link", { name: /Le métier à tisser/ })).toHaveAttribute("href", "#a");
    await user.click(screen.getByRole("button", { name: /Patrimoine/ }));
    expect(screen.getByRole("button", { name: /Patrimoine/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("link", { name: /Le métier à tisser/ })).toBeNull();
    expect(screen.getByRole("link", { name: /Lire une fresque/ })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
    render(<ArticleCard article={articles[2]} variant="row" />);
    expect(screen.getAllByText(/9 min de lecture/).length).toBeGreaterThan(0);
  });

  it("article reader has a progress bar and contents that move the focus", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ArticleReader
        article={articles[0]}
        sections={[
          { id: "s1", title: "Une bande", content: <p>Texte.</p> },
          { id: "s2", title: "La grille", content: <p>Texte.</p> },
        ]}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "Progression de lecture" })).toBeTruthy();
    await user.click(within(screen.getByRole("navigation", { name: "Sommaire" })).getByRole("link", { name: /La grille/ }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "La grille" }));
    expect(await violations(container)).toEqual([]);
  });

  it("card fan moves with keys and buttons and wraps around", async () => {
    const user = userEvent.setup();
    const cards = ["Un", "Deux", "Trois"].map((title, i) => ({ id: String(i), title, image: `/${i}.webp` }));
    const { container } = render(<CardFan cards={cards} label="Films" />);
    const live = container.querySelector("[aria-live]")!;
    expect(live.textContent).toContain("Deux");
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(live.textContent).toContain("Trois");
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(live.textContent).toContain("Un");
    fireEvent.keyDown(screen.getByRole("button", { name: "Précédent" }), { key: "End" });
    expect(live.textContent).toContain("Trois");
    expect(screen.getByRole("group", { name: "3 sur 3 : Trois" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("text outline is one named image", async () => {
    const { container } = render(<TextHoverOutline text="Ganvié" />);
    expect(screen.getByRole("img", { name: "Ganvié" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("mask reveal hides the under layer until the toggle shows it", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CursorMaskReveal reveal={<p>Dessous</p>}>
        <p>Dessus</p>
      </CursorMaskReveal>,
    );
    expect(screen.queryByText("Dessous")?.closest("[aria-hidden=true]")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tout révéler" }));
    expect(screen.getByRole("button", { name: "Masquer" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Dessous")?.closest("[aria-hidden=true]")).toBeNull();
    expect(screen.queryByText("Dessus")?.closest("[aria-hidden=true]")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("device frame is a named image unless interactive", async () => {
    const width = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
    Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 300 });
    const { container } = render(
      <>
        <DeviceFrame device="phone" label="Écran des commandes">
          <a href="#x">Lien</a>
        </DeviceFrame>
        <DeviceFrame device="browser" url="exemple.bj" label="Le journal" interactive>
          <a href="#y">Ouvrir</a>
        </DeviceFrame>
      </>,
    );
    expect(screen.getByRole("img", { name: "Écran des commandes" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Lien" })).toBeNull();
    expect(screen.getByRole("link", { name: "Ouvrir" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
    if (width) Object.defineProperty(HTMLElement.prototype, "clientWidth", width);
  });

  it("ai island says its state and collapses the answer on Escape", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<AiIsland state="thinking" step="Lecture de 3 factures" stepIndex={0} stepCount={3} />);
    expect(container.querySelector("[aria-live]")?.textContent).toBe("Lecture de 3 factures");
    rerender(<AiIsland state="answer" answer="Réponse ici." actions={[{ label: "Copier", onClick: () => {} }]} />);
    expect(screen.getByText("Réponse ici.")).toBeTruthy();
    screen.getByRole("button", { name: "Copier" }).focus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Ouvrir la réponse" })).toHaveAttribute("aria-expanded", "false");
    expect(await violations(container)).toEqual([]);
  });
});

describe("subscription", () => {
  const plans = [
    { id: "s", name: "Essentiel", blurb: "Seul.", price: { monthly: 1500, yearly: 1250 }, features: ["A"], maxSeats: 3 },
    { id: "t", name: "Équipe", blurb: "Équipe.", price: { monthly: 2400, yearly: 2000 }, features: ["B"] },
  ];

  it("plan picker: radio group, seats, summary and no same-plan confirm", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const { container } = render(<PlanPicker plans={plans} currentPlan="s" currentSeats={2} defaultPeriod="month" onConfirm={onConfirm} />);
    expect(screen.getByRole("button", { name: "C'est déjà ta formule" })).toBeDisabled();
    screen.getByRole("radio", { name: /Essentiel/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: /Équipe/ })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("button", { name: "Ajouter un siège" }));
    await user.click(screen.getByRole("button", { name: "Passer à Équipe" }));
    expect(onConfirm).toHaveBeenCalledWith(expect.objectContaining({ seats: 3, period: "month", perBilling: 7200 }));
    await user.click(screen.getByRole("button", { name: "Ajouter un siège" }));
    expect(screen.getByRole("radio", { name: /Essentiel/ })).toHaveAttribute("aria-disabled", "true");
    expect(await violations(container)).toEqual([]);
  });

  it("cancel flow: reason, offer, then confirmation, with the way out always there", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <CancelFlow
        planName="Équipe"
        activeUntil="2026-12-31"
        onCancel={onCancel}
        reasons={[
          { id: "price", label: "Trop cher", offer: { title: "−30 %", text: "Remise.", accept: "Prendre la remise" } },
          { id: "other", label: "Autre" },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Résilier l'abonnement" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "Continuer" })).toBeDisabled();
    await user.click(within(dialog).getByRole("radio", { name: "Trop cher" }));
    await user.click(within(dialog).getByRole("button", { name: "Continuer" }));
    expect(within(dialog).getByRole("button", { name: "Prendre la remise" })).toBeTruthy();
    expect(within(dialog).getByText(/reste active jusqu'au 31 décembre 2026/)).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Résilier" }));
    expect(onCancel).toHaveBeenCalledWith("price", "");
    expect(within(dialog).getByText("C'est noté")).toBeTruthy();
    expect(await violations(dialog)).toEqual([]);
  });

  it("credit packs: meter, saving, switch and the exact charge", async () => {
    const user = userEvent.setup();
    const onBuy = vi.fn();
    const { container } = render(
      <CreditPacks
        used={1680}
        allowance={2000}
        resetsOn="2027-01-01"
        onBuy={onBuy}
        packs={[
          { id: "s", credits: 500, price: 900 },
          { id: "m", credits: 2000, price: 3000 },
        ]}
      />,
    );
    expect(screen.getByRole("meter", { name: "Crédits utilisés" })).toHaveAttribute("aria-valuetext", "320 restants");
    expect(screen.getByText("−17 %")).toBeTruthy();
    expect(screen.getByLabelText("Seuil")).toBeDisabled();
    await user.click(screen.getByRole("switch", { name: "Recharge automatique" }));
    expect(screen.getByLabelText("Seuil")).not.toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Acheter 2/ }));
    expect(onBuy).toHaveBeenCalledWith(expect.objectContaining({ id: "m" }));
    expect(await violations(container)).toEqual([]);
  });

  it("loyalty card says the way to the next tier and the stamps", async () => {
    const { container } = render(
      <LoyaltyCard
        member="Awa"
        points={1340}
        tiers={[
          { name: "Cauri", from: 0 },
          { name: "Lagune", from: 500 },
          { name: "Palais", from: 2000 },
        ]}
        stamps={7}
        stampReward="une livraison"
        rewards={[{ label: "Livraison prioritaire", unlocked: true }]}
      />,
    );
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "Encore 660 points pour Palais");
    expect(screen.getByText(/7 tampons sur 10/)).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("referral card copies the link and announces it", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const { container } = render(<ReferralCard link="https://x.bj/i/a" reward="un mois" message="Viens" referrals={[{ name: "Koffi", status: "joined" }]} />);
    await user.click(screen.getByRole("button", { name: "Copier" }));
    expect(writeText).toHaveBeenCalledWith("https://x.bj/i/a");
    expect(screen.getByText("Lien copié dans le presse-papiers")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });
});

describe("app screens", () => {
  const root = {
    id: "r",
    name: "Documents",
    kind: "folder" as const,
    children: [
      { id: "a", name: "Dossier A", kind: "folder" as const, children: [{ id: "f", name: "Convention.pdf", kind: "file" as const, size: 1200 }] },
      { id: "g", name: "Photo.webp", kind: "file" as const, size: 500 },
    ],
  };

  it("file manager opens folders with Enter, goes up with Backspace and walks the tree", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileManager root={root} />);
    const list = screen.getByRole("listbox", { name: "Documents" });
    within(list)
      .getByRole("option", { name: /Dossier A/ })
      .focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("listbox", { name: "Dossier A" })).toBeTruthy();
    expect(screen.getByText("Dossier A", { selector: "[aria-current=location]" })).toBeTruthy();
    within(screen.getByRole("listbox")).getByRole("option").focus();
    await user.keyboard("{Backspace}");
    expect(screen.getByRole("listbox", { name: "Documents" })).toBeTruthy();
    const tree = screen.getByRole("tree", { name: "Dossiers" });
    expect(within(tree).getAllByRole("treeitem").length).toBeGreaterThan(1);
    expect(await violations(container)).toEqual([]);
  });

  it("activity feed posts a comment and removes an attachment", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ActivityFeed
        now={new Date(2026, 11, 16, 17)}
        me="Awa"
        events={[{ id: "1", kind: "paid", at: new Date(2026, 11, 16, 15).toISOString(), actor: "Client", text: "a payé" }]}
        attachments={[{ id: "a", name: "F.pdf", size: 1000, href: "#f" }]}
      />,
    );
    expect(screen.getByText("Aujourd'hui")).toBeTruthy();
    await user.type(screen.getByLabelText("Écrire un commentaire"), "Bien reçu");
    await user.click(screen.getByRole("button", { name: "Publier" }));
    expect(screen.getByText("Bien reçu")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Retirer F.pdf" }));
    expect(screen.queryByRole("link", { name: "Télécharger F.pdf" })).toBeNull();
    expect(screen.getByText("F.pdf retiré")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("pipeline bar segments are named toggles", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <PipelineBar
        onValueChange={onChange}
        stages={[
          { id: "a", label: "Nouveaux", count: 2 },
          { id: "b", label: "Certifiés", count: 6 },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Certifiés : 6 sur 8" }));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("button", { name: "Certifiés : 6 sur 8" })).toHaveAttribute("aria-pressed", "true");
    expect(await violations(container)).toEqual([]);
  });

  it("step timeline opens the current step and toggles others", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <StepTimeline
        steps={[
          { id: "a", title: "Dépôt", status: "done", description: "Fait." },
          { id: "b", title: "Audit", status: "current", tasks: [{ label: "Choisir la date", done: true }] },
        ]}
      />,
    );
    expect(screen.getByText("Choisir la date")).toBeVisible();
    const toggle = screen.getAllByRole("button", { name: /Détails/ })[0];
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(await violations(container)).toEqual([]);
  });

  it("org chart moves with arrows, adds with Insert and removes with Delete", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <OrgChart
        onChange={onChange}
        defaultValue={{
          id: "d",
          name: "Awa",
          role: "Directrice",
          kind: "dir",
          children: [{ id: "p", name: "Koffi", role: "Pédagogie", kind: "ped", children: [{ id: "p1", name: "Mariam", role: "Formatrice", kind: "ped" }] }],
        }}
        kinds={[
          { id: "dir", label: "Direction", tone: "primary" },
          { id: "ped", label: "Pédagogie", tone: "brand-2" },
        ]}
      />,
    );
    const top = screen.getByRole("treeitem", { name: /^Awa/ });
    top.focus();
    await user.keyboard("{ArrowDown}");
    await act(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /^Koffi/ }));
    await user.keyboard("{Delete}");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ children: [expect.objectContaining({ id: "p1" })] }));
    expect(screen.getByText(/Koffi retiré/)).toBeTruthy();
    // A tree item is named by its own card (aria-labelledby), not by its whole subtree: the
    // experimental label/content rule reads the reports' text as the item's and cannot apply.
    expect((await axe(container, { rules: { region: { enabled: false }, "label-content-name-mismatch": { enabled: false } } })).violations).toEqual([]);
  });

  it("video room toggles the mic and opens the connection report", async () => {
    const user = userEvent.setup();
    const start = Date.now() - 600_000;
    const { container } = render(
      <VideoRoom
        title="Séance"
        me="u1"
        startedAt={start}
        participants={[
          { id: "u1", name: "Awa", muted: true },
          { id: "u2", name: "Koffi", sessions: [{ join: start, leave: start + 300_000 }] },
        ]}
      />,
    );
    const mic = screen.getByRole("button", { name: "Micro" });
    expect(mic).toHaveAttribute("aria-pressed", "false");
    await user.click(mic);
    expect(mic).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Discussion" }));
    expect(screen.getByRole("complementary", { name: "Discussion" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Rapport de connexion" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("rowheader", { name: /Koffi/ })).toBeTruthy();
  });

  it("star rating is a radio group and the review list filters by rating", async () => {
    const user = userEvent.setup();
    const onRate = vi.fn();
    const { container } = render(
      <>
        <StarRating onValueChange={onRate} labels={["1", "2", "3", "4", "5"]} />
        <Stars value={4.5} />
        <ReviewList
          reviews={[
            { id: "a", author: "Awa", rating: 5, date: "2026-12-01", text: "Excellent." },
            { id: "b", author: "Koffi", rating: 3, date: "2026-12-02", text: "Moyen." },
          ]}
        />
      </>,
    );
    screen.getByRole("radio", { name: /1 étoile/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(onRate).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("img", { name: "4,5 sur 5" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /^3/ }));
    expect(screen.queryByText("Excellent.")).toBeNull();
    expect(screen.getByText("Moyen.")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("public schedule shows seats in words, full sessions and month moves", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PublicSchedule
        waitlistHref={(s) => `#w-${s.id}`}
        sessions={[
          { id: "1", title: "Comptabilité", category: "Gestion", start: "2027-01-06T09:00:00", duration: "3 jours", place: "Cotonou", seats: 12, seatsLeft: 2, href: "#1" },
          { id: "2", title: "Prise de parole", category: "Communication", start: "2027-01-13T09:00:00", duration: "2 jours", place: "Porto-Novo", seats: 10, seatsLeft: 0, href: "#2" },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "2 places libres sur 12" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Liste d'attente.*Prise de parole/ })).toHaveAttribute("href", "#w-2");
    expect(screen.getByRole("link", { name: /S'inscrire.*Comptabilité/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Mois suivant" }));
    expect(screen.getByText(/Aucune session/)).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });
});
