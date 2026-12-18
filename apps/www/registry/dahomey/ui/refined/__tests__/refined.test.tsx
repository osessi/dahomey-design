// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

vi.mock("@/components/dahomey/bot-3d/bot-3d", () => ({
  Bot3D: ({ label, state }: { label?: string; state?: string }) => (
    <button type="button" aria-label={label} data-state={state}>
      bot
    </button>
  ),
}));

import { BackToTop } from "../back-to-top";
import { Banner, TrialBanner } from "../banner";
import { CtaStages } from "../cta-stages";
import { FlowingMenu } from "../flowing-menu";
import { Hero3D } from "../hero-3d";
import { ImpersonationBanner } from "../impersonation-banner";
import { LiveCard } from "../live-card";
import { MegaMenu } from "../mega-menu";
import { MockupInvoice } from "../mockup-invoice";
import { MockupPipeline } from "../mockup-pipeline";
import { MockupWorkflow } from "../mockup-workflow";
import { OrbitShowcase } from "../orbit-showcase";
import { PageGlyph } from "../page-glyph";
import { PainPoints } from "../pain-points";
import { StepList } from "../step-list";
import { TrustSeals } from "../trust-seals";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});
afterEach(cleanup);

const DAY = 86_400_000;

describe("navigation", () => {
  const menu = (
    <MegaMenu
      label="Solutions"
      cards={[{ title: "Formation", description: "Programmes et sessions.", href: "#a" }]}
      groups={[{ title: "Par besoin", links: [{ label: "Créer", href: "#b" }, { label: "Facturer", href: "#c", current: true }] }]}
      footer={{ text: "Un seul outil.", link: { label: "Tout voir", href: "#d" } }}
    />
  );

  it("mega menu opens on click and closes on Escape, focus back on the trigger", async () => {
    const user = userEvent.setup();
    render(menu);
    const trigger = screen.getByRole("button", { name: "Solutions" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: /Facturer/ }).getAttribute("aria-current")).toBe("page");
    await user.keyboard("{Escape}");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("mega menu has no axe violations when open", async () => {
    const { container } = render(<MegaMenu {...menu.props} defaultOpen />);
    expect(await violations(container)).toEqual([]);
  });

  it("flowing menu is a named list of links, its bands hidden", async () => {
    const { container } = render(<FlowingMenu label="Studio" items={[{ label: "Projets", href: "#p", meta: "24" }, { label: "Contact", href: "#c" }]} />);
    expect(screen.getByRole("navigation", { name: "Studio" })).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(await violations(container)).toEqual([]);
  });

  it("back to top is inert until the page scrolls past the threshold", async () => {
    render(<BackToTop threshold={100} />);
    const btn = screen.getByRole("button", { name: "Revenir en haut", hidden: true });
    expect(btn.hasAttribute("inert")).toBe(true);
    Object.defineProperty(window, "scrollY", { value: 300, configurable: true });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    await waitFor(() => expect(btn.hasAttribute("inert")).toBe(false));
  });
});

describe("banners", () => {
  it("closes and remembers the close", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    const { unmount } = render(<Banner tag="Nouveau" storageKey="t-banner">Bonjour</Banner>);
    await user.click(screen.getByRole("button", { name: "Fermer l'annonce" }));
    expect(screen.queryByText("Bonjour")).toBeNull();
    unmount();
    render(<Banner tag="Nouveau" storageKey="t-banner">Bonjour</Banner>);
    await act(async () => {});
    expect(screen.queryByText("Bonjour")).toBeNull();
  });

  it("trial banner counts days and exposes its meter", async () => {
    const now = new Date("2026-12-14T09:00:00Z");
    const { container } = render(<TrialBanner endsAt={now.getTime() + 5 * DAY} totalDays={14} now={now} href="#o" />);
    expect(screen.getByText("Il te reste 5 jours d'essai gratuit.")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("9");
    expect(await violations(container)).toEqual([]);
  });

  it("trial banner says when it is over and cannot be closed", () => {
    const now = new Date("2026-12-14T09:00:00Z");
    render(<TrialBanner endsAt={now.getTime() - DAY} now={now} href="#o" />);
    expect(screen.getByText(/essai gratuit est terminé/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Fermer l'annonce" })).toBeNull();
  });

  it("impersonation banner waits for the exit", async () => {
    let done!: () => void;
    const onExit = vi.fn(() => new Promise<void>((r) => (done = r)));
    const { container } = render(<ImpersonationBanner user={{ name: "Awa Mensah", role: "Gestionnaire" }} startedAt={Date.now() - 60_000} onExit={onExit} readOnly />);
    expect(screen.getByRole("region", { name: "Session d'assistance" })).toBeTruthy();
    expect(screen.getByRole("timer").getAttribute("aria-label")).toMatch(/depuis 1 min/);
    expect(await violations(container)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Revenir à mon compte" }));
    expect(onExit).toHaveBeenCalled();
    expect((screen.getByRole("button", { name: "Retour…" }) as HTMLButtonElement).disabled).toBe(true);
    await act(async () => done());
    expect((screen.getByRole("button", { name: "Revenir à mon compte" }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe("sections", () => {
  it("hero switches the bot's state from a radio group", async () => {
    const user = userEvent.setup();
    const { container } = render(<Hero3D title="Un assistant" action={{ label: "Essayer", href: "#e" }} botLabel="Assistant" />);
    expect(screen.getByRole("heading", { level: 1, name: "Un assistant" })).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "Parle" }));
    expect(screen.getByRole("radio", { name: "Parle" }).getAttribute("aria-checked")).toBe("true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Au repos" }).getAttribute("aria-checked")).toBe("true");
    expect(await violations(container)).toEqual([]);
  });

  it("pain points name every chore in the heading", async () => {
    const { container } = render(<PainPoints items={[{ pain: "la double saisie", coveredBy: "Fiche unique" }, { pain: "les relances", coveredBy: "Relances" }]} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toContain("la double saisie, les relances");
    expect(await violations(container)).toEqual([]);
  });

  it("cta stages list the path in order", async () => {
    const { container } = render(<CtaStages title="Prêt ?" action={{ label: "Commencer", href: "#c" }} stages={["Trouvé", "Contacté", "Client"]} stagesLabel="Parcours" />);
    expect(screen.getByRole("list", { name: "Parcours" }).querySelectorAll("li")).toHaveLength(3);
    expect(await violations(container)).toEqual([]);
  });

  it("trust seals and orbit showcase pass axe", async () => {
    const { container } = render(
      <>
        <TrustSeals seals={[{ ring: "Conçu pour le RGPD", label: "RGPD", caption: "Registre intégré.", href: "#rgpd" }, { ring: "Hébergé en UE", label: "UE", caption: "Paris." }]} />
        <OrbitShowcase core={<span>D</span>} coreLabel="Survole" items={[{ label: "Bouger", description: "Chaque jour.", icon: <svg />, href: "#b" }, { label: "Penser", description: "Dix minutes.", icon: <svg /> }, { label: "Dormir", description: "Une heure fixe.", icon: <svg /> }]} />
      </>,
    );
    expect(await violations(container)).toEqual([]);
  });

  it("orbit writes the focused pillar in the core", () => {
    render(<OrbitShowcase core={<span>D</span>} coreLabel="Survole" items={[{ label: "Bouger", description: "Chaque jour.", icon: <svg />, href: "#b" }, { label: "Penser", description: "Dix minutes.", icon: <svg /> }, { label: "Dormir", description: "Une heure.", icon: <svg /> }]} />);
    fireEvent.focus(screen.getByRole("link", { name: /Bouger/ }));
    expect(screen.getByText("Chaque jour.", { selector: "p" })).toBeTruthy();
  });
});

describe("display", () => {
  it("live card pauses with its button and passes axe", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LiveCard label="Prochain rendez-vous" tag="Démo" entries={[{ day: "Mar.", time: "10:30", title: "Agbo", status: "Réservé", person: "Koffi A" }, { day: "Mer.", time: "14:00", title: "Lumière", status: "Confirmé", person: "Inès D" }]} />,
    );
    const pause = screen.getByRole("button", { name: "Mettre en pause" });
    await user.click(pause);
    expect(screen.getByRole("button", { name: "Reprendre" }).getAttribute("aria-pressed")).toBe("true");
    expect(await violations(container)).toEqual([]);
  });

  it("page glyph plays its icon on hover and is decorative by default", () => {
    const start = vi.fn();
    const play = { current: { start, stop: vi.fn() } };
    const { container } = render(<PageGlyph icon={<svg />} play={play} />);
    const glyph = container.querySelector("[data-slot=page-glyph]")!;
    expect(glyph.getAttribute("aria-hidden")).toBe("true");
    fireEvent.pointerEnter(glyph);
    expect(start).toHaveBeenCalled();
  });

  it("step list moves with arrows and marks the chosen step", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<StepList items={[{ title: "Un" }, { title: "Deux" }, { title: "Trois" }]} onValueChange={onChange} />);
    const rows = screen.getAllByRole("button");
    expect(rows[0].getAttribute("aria-current")).toBe("step");
    rows[0].focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith(2);
    expect(rows[2].getAttribute("aria-current")).toBe("step");
    expect(await violations(container)).toEqual([]);
  });

  it("mockups are named images and pass axe", async () => {
    const { container } = render(
      <>
        <MockupPipeline stages={[{ id: "a", title: "À traiter" }, { id: "w", title: "Gagnée" }]} deals={[{ id: "1", name: "Agbo", amount: 1000, stage: "a" }]} moves={[{ id: "1", to: "w" }]} />
        <MockupInvoice number="F-1" client={{ name: "Agbo" }} lines={[{ label: "Atelier", quantity: 2, unit: 1000 }]} />
        <MockupWorkflow name="Relance" nodes={[{ kind: "Déclencheur", title: "Échéance", detail: "8 h", log: "ok" }]} />
      </>,
    );
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(screen.getByRole("img", { name: /pipeline de ventes/ })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });
});
