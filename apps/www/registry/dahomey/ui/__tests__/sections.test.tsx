// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { ContactDialog } from "../sections/contact-dialog";
import { CookieConsent } from "../sections/cookie-consent";
import { FaqChat } from "../sections/faq-chat";
import { HeroPrompt } from "../sections/hero-prompt";
import { IntegrationsShowcase } from "../sections/integrations-wheel";
import { PricingEstimator } from "../sections/pricing-estimator";
import { RevenueCalculator } from "../sections/revenue-calculator";
import { TimelinePinned } from "../sections/timeline-pinned";

const AXE = { rules: { region: { enabled: false } } };

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  window.matchMedia ??= ((query: string) => ({ matches: query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  // jsdom has no <dialog> methods.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  cleanup();
  document.cookie = "dh_consent=; Max-Age=0; Path=/";
});

describe("hero prompt", () => {
  it("sends the brief, shows the preview, then the email step ends on the rosette", async () => {
    const onPreview = vi.fn(async ({ brief }: { brief: string }) => [`Résultat pour ${brief}`]);
    const onSubmit = vi.fn();
    const { container } = render(
      <HeroPrompt
        label="De quoi avez-vous besoin ?"
        examples={["Un tableau de bord"]}
        withVoice={false}
        onPreview={onPreview}
        renderPreview={(r: string[]) => <p>{r[0]}</p>}
        email={{ cta: "Recevoir", title: "Où l'envoyer ?", submit: "Envoyer", doneTitle: "C'est noté.", onSubmit }}
      />,
    );
    expect((await axe(container, AXE)).violations).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Un tableau de bord" }));
    fireEvent.click(screen.getByRole("button", { name: /Voir l'aperçu/ }));
    expect(await screen.findByText("Résultat pour Un tableau de bord")).toBeTruthy();
    expect(onPreview).toHaveBeenCalledWith(expect.objectContaining({ brief: "Un tableau de bord", site: null, voice: null }), expect.any(AbortSignal));
    fireEvent.click(screen.getByRole("button", { name: /Recevoir/ }));
    const field = screen.getByLabelText("Adresse e-mail");
    fireEvent.change(field, { target: { value: "pas-un-mail" } });
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/adresse valide/);
    fireEvent.change(field, { target: { value: "Awa@Exemple.bj" } });
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    expect(await screen.findByText("C'est noté.")).toBeTruthy();
    expect(onSubmit).toHaveBeenCalledWith("awa@exemple.bj", expect.anything());
  });

  it("says so when the preview fails, and retries", async () => {
    let calls = 0;
    render(<HeroPrompt label="Besoin" withVoice={false} withSite={false} onPreview={async () => (++calls === 1 ? Promise.reject(new Error("x")) : "ok")} renderPreview={(r: string) => <p>{r}</p>} />);
    fireEvent.change(screen.getByLabelText("Besoin"), { target: { value: "un formulaire" } });
    fireEvent.click(screen.getByRole("button", { name: /Voir l'aperçu/ }));
    expect((await screen.findByRole("status")).textContent).toMatch(/n'a pas pu/);
    fireEvent.click(screen.getByRole("button", { name: /Réessayer/ }));
    expect(await screen.findByText("ok")).toBeTruthy();
  });

  it("refuses a website that is not one", () => {
    render(<HeroPrompt label="Besoin" withVoice={false} onPreview={async () => 1} renderPreview={() => null} />);
    fireEvent.change(screen.getByLabelText("Besoin"), { target: { value: "un site" } });
    fireEvent.change(screen.getByPlaceholderText("votre-site.fr"), { target: { value: "pas un site" } });
    fireEvent.click(screen.getByRole("button", { name: /Voir l'aperçu/ }));
    expect(screen.getByRole("alert").textContent).toMatch(/adresse de site/);
  });
});

describe("pricing estimator", () => {
  it("prices the team from the controls and compares with people", async () => {
    const { container } = render(
      <PricingEstimator
        config={{ unit: { singular: "agent", plural: "agents" }, capacityPerMonth: 600, monthly: 290, annual: 2900, currency: "EUR" }}
        comparison={{ title: "Avec des personnes", capacityLabel: "Prospects par personne", costLabel: "Coût par personne", capacityPerMonth: 400, monthlyCost: 8000 }}
      />,
    );
    expect((await axe(container, AXE)).violations).toEqual([]);
    expect(screen.getByRole("img", { name: "3 agents" })).toBeTruthy();
    fireEvent.click(screen.getByLabelText("12 mois"));
    expect(screen.getByRole("img", { name: "1 agent" })).toBeTruthy();
    const share = screen.getByRole("slider", { name: "Part à atteindre" });
    expect(share.getAttribute("aria-valuetext")).toBe("25 % du marché");
    expect(within(screen.getByTestId("pricing-comparison")).getByText(/− 98 %/)).toBeTruthy();
  });
});

describe("revenue calculator", () => {
  it("projects twelve months, names every bar and turns acquisition on", async () => {
    const { container } = render(
      <RevenueCalculator
        channels={[{ id: "search", label: "Annonces", costPerVisitor: 2, visitorToLead: 10, rampMonths: 1 }]}
        initial={{ network: 300, price: 50, adoption: 20, churn: 0, acquisition: false, channels: [{ id: "search", budget: 1000 }], leadToClient: 10, levers: [] }}
      />,
    );
    expect((await axe(container, AXE)).violations).toEqual([]);
    expect(screen.getAllByRole("button", { name: /^Mois \d+ :/ })).toHaveLength(12);
    expect(screen.getByRole("button", { name: /^Mois 12 : 3\s000\s€ de revenus, 60 abonnés/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("switch", { name: "Acquisition payante" }));
    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Annonces" })).toBeTruthy();
  });
});

describe("faq chat", () => {
  it("asks a question, answers it (at once under reduced motion), and offers a contact at the end", async () => {
    const { container } = render(<FaqChat items={[{ question: "Est-ce gratuit ?", answer: "Oui, sous licence MIT." }]} contact={{ label: "Écrivez-nous", href: "#contact" }} />);
    expect((await axe(container, AXE)).violations).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Est-ce gratuit ?" }));
    const log = screen.getByRole("log");
    await waitFor(() => expect(within(log).getAllByText("Oui, sous licence MIT.").length).toBeGreaterThan(0));
    expect(screen.getByRole("link", { name: "Écrivez-nous" })).toBeTruthy();
  });
});

describe("contact dialog", () => {
  it("checks on send, focuses the first wrong field, then confirms only once onSubmit resolves", async () => {
    const onSubmit = vi.fn(async () => undefined);
    render(<ContactDialog onSubmit={onSubmit} trigger={(open) => <button onClick={open}>Nous écrire</button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Nous écrire" }));
    fireEvent.click(screen.getByRole("button", { name: /Envoyer le message/ }));
    expect(document.activeElement?.getAttribute("autocomplete")).toBe("given-name");
    expect(screen.getByText("Indiquez votre prénom.")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    const set = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
    set("Prénom", "Awa");
    set("Nom", "Hounkpè");
    set("E-mail", "awa@exemple.bj");
    set("Entreprise", "Atelier");
    set("Message", "Bonjour, une question sur vos tarifs.");
    fireEvent.click(screen.getByRole("radio", { name: /Presse/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Envoyer le message/ })));
    expect(await screen.findByText("Merci, Awa.")).toBeTruthy();
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ email: "awa@exemple.bj", reason: "Presse" }), expect.objectContaining({ honeypot: "" }));
  });

  it("keeps the message and says it did not go when onSubmit throws", async () => {
    render(<ContactDialog onSubmit={async () => Promise.reject(new Error("offline"))} trigger={(open) => <button onClick={open}>Ouvrir</button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir" }));
    for (const [label, value] of [["Prénom", "Awa"], ["Nom", "H"], ["E-mail", "awa@exemple.bj"], ["Entreprise", "Atelier"], ["Message", "Une question assez longue."]]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(screen.getByRole("radio", { name: /Autre/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Envoyer le message/ })));
    expect((await screen.findByRole("alert")).textContent).toMatch(/n'est pas parti/);
    expect((screen.getByLabelText("Message") as HTMLTextAreaElement).value).toBe("Une question assez longue.");
  });
});

describe("cookie consent", () => {
  it("offers equal choices, stores a refusal, and the preferences toggle categories", async () => {
    render(<CookieConsent categories={[{ id: "analytics", title: "Mesure d'audience", description: "Compte les visites." }]} />);
    const banner = await screen.findByTestId("cookie-banner");
    const refuse = within(banner).getByRole("button", { name: "Tout refuser" });
    const accept = within(banner).getByRole("button", { name: "Tout accepter" });
    expect(refuse.className).toBe(accept.className);
    fireEvent.click(within(banner).getByRole("button", { name: "Préférences" }));
    const toggle = screen.getByRole("switch", { name: "Mesure d'audience" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("switch", { name: /Strictement nécessaire/ }).getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer mes choix" }));
    expect(document.cookie).toMatch(/dh_consent=/);
    expect(decodeURIComponent(document.cookie)).toMatch(/"analytics":1/);
    await waitFor(() => expect(screen.queryByTestId("cookie-banner")).toBeNull());
  });
});

describe("wheel and timeline", () => {
  it("lights a category from its row, and lists the timeline's steps in order", async () => {
    const { container } = render(
      <>
        <IntegrationsShowcase center={<span>D</span>} title="Collections" categories={[{ id: "a", label: "Graphiques" }]} items={[{ id: "x", label: "Courbes", category: "a", icon: <svg /> }]} />
        <TimelinePinned steps={[{ title: "Lire", body: "La source." }, { title: "Noter", body: "De 1 à 5." }]} />
      </>,
    );
    expect((await axe(container, AXE)).violations).toEqual([]);
    const row = screen.getByRole("button", { name: /Graphiques/ });
    fireEvent.click(row);
    expect(row.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector('[data-state="on"]')).toBeTruthy();
    expect(screen.getByRole("img", { name: "Collections : Courbes" })).toBeTruthy();
    const lists = screen.getAllByRole("list", { name: "Étapes" });
    expect(within(lists[0]).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Lire", "Noter"]);
  });
});
