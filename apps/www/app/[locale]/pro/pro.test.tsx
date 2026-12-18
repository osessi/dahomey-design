// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/lib/theme/theme-provider";

const joinWaitlistAction = vi.fn();
vi.mock("./actions", () => ({
  joinWaitlistAction: (...args: unknown[]) => joinWaitlistAction(...args),
}));

// jsdom has no matchMedia; the button's FaLoader reads prefers-reduced-motion through it.
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
}));

const { ProOffer } = await import("./pro-offer");

function renderOffer(props: { waitlistOpen: boolean; checkoutUrl?: string | null }) {
  return render(
    <ThemeProvider>
      <ProOffer formStamp={props.waitlistOpen ? "signed-stamp" : null} checkoutUrl={props.checkoutUrl ?? null} />
    </ThemeProvider>,
  );
}

afterEach(() => {
  cleanup();
  joinWaitlistAction.mockReset();
  document.documentElement.removeAttribute("style");
  localStorage.clear();
});

describe("Pro page", () => {
  it("presents the offer with a rosette per feature", () => {
    renderOffer({ waitlistOpen: true });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Ta marque/);
    const list = screen.getByRole("list", { name: "Ce que contient Pro" });
    const items = within(list).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector("b")?.textContent)).toEqual([
      "Palette sur mesure.",
      "Éléments Pro.",
      "Mises à jour.",
      "Support.",
    ]);
    for (const li of items) expect(li.querySelector("svg.dh-vb")).not.toBeNull();
  });

  it("shows the waitlist form when storage is configured", () => {
    renderOffer({ waitlistOpen: true });
    expect(screen.getByRole("textbox", { name: "Adresse e-mail" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Rejoindre la liste d'attente" })).toBeTruthy();
    expect(screen.queryByText("Inscriptions bientôt ouvertes")).toBeNull();
  });

  it("replaces the form with a notice without storage keys", () => {
    renderOffer({ waitlistOpen: false });
    expect(screen.getByText("Inscriptions bientôt ouvertes")).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Adresse e-mail" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Rejoindre la liste d'attente" })).toBeNull();
  });

  it("hides the buy button until Stripe is configured", () => {
    renderOffer({ waitlistOpen: true });
    expect(screen.queryByRole("link", { name: /Acheter/ })).toBeNull();
    cleanup();
    renderOffer({ waitlistOpen: true, checkoutUrl: "https://buy.stripe.com/test_123" });
    expect(screen.getByRole("link", { name: /Acheter/ }).getAttribute("href")).toBe("https://buy.stripe.com/test_123");
  });

  it("thanks the visitor once the e-mail is on the list", async () => {
    joinWaitlistAction.mockResolvedValue({ status: "ok" });
    renderOffer({ waitlistOpen: true });
    const input = screen.getByRole("textbox", { name: "Adresse e-mail" });
    fireEvent.change(input, { target: { value: "ami@exemple.com" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Rejoindre la liste d'attente" }));
    });
    expect(await screen.findByText(/Presque fini : confirme ton adresse/)).toBeTruthy();
    const sent = joinWaitlistAction.mock.calls[0][1] as FormData;
    expect(sent.get("email")).toBe("ami@exemple.com");
    expect(sent.get("stamp")).toBe("signed-stamp");
    expect(sent.get("website")).toBe("");
  });

  it("flags an invalid e-mail on the field", async () => {
    joinWaitlistAction.mockResolvedValue({ status: "invalid" });
    renderOffer({ waitlistOpen: true });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Rejoindre la liste d'attente" }));
    });
    expect(await screen.findByText("Cette adresse ne semble pas valide.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Adresse e-mail" }).getAttribute("aria-invalid")).toBe("true");
  });

  it("hides the honeypot from people and assistive tech", () => {
    const { container } = renderOffer({ waitlistOpen: true });
    const trap = container.querySelector('input[name="website"]') as HTMLInputElement;
    expect(trap.tabIndex).toBe(-1);
    expect(trap.autocomplete).toBe("off");
    expect(trap.closest("[aria-hidden]")).not.toBeNull();
    expect(trap.closest("[aria-hidden]")?.className).toContain("-left-[9999px]");
  });

  it("explains the consent and links to the privacy notice", () => {
    renderOffer({ waitlistOpen: true });
    expect(screen.getByText(/sert uniquement à t'envoyer un e-mail de confirmation/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Confidentialité" }).getAttribute("href")).toBe("/confidentialite");
  });

  it("says so when rate limited", async () => {
    joinWaitlistAction.mockResolvedValue({ status: "rate_limited" });
    renderOffer({ waitlistOpen: true });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Rejoindre la liste d'attente" }));
    });
    expect(await screen.findByText("Trop de tentatives d'un coup. Réessaie dans quelques minutes.")).toBeTruthy();
  });

  it("applies a custom palette from the pickers, and resets it", () => {
    renderOffer({ waitlistOpen: true });
    const primary = screen.getByLabelText("Couleur primaire") as HTMLInputElement;
    expect(primary.value).toBe("#c4521a");
    act(() => {
      fireEvent.change(primary, { target: { value: "#112233" } });
    });
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("#112233");
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Réinitialiser" }));
    });
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("");
  });
});
