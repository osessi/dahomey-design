// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createConfirmToken } from "@/lib/waitlist-token";

const confirmWaitlistAction = vi.fn();
vi.mock("../actions", () => ({
  confirmWaitlistAction: (...args: unknown[]) => confirmWaitlistAction(...args),
  joinWaitlistAction: vi.fn(),
}));
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
}));

const { default: ConfirmPage } = await import("./page");

const ENV = {
  RESEND_API_KEY: "re_test",
  RESEND_AUDIENCE_ID: "aud_123",
  RESEND_FROM: "Dahomey <pro@exemple.com>",
  WAITLIST_SECRET: "test-secret-0123456789-abcdefghij-klm",
  UPSTASH_REDIS_REST_URL: "https://redis.exemple.com",
  UPSTASH_REDIS_REST_TOKEN: "up_test",
  SITE_URL: "https://dahomey.exemple.com",
};

async function renderPage(token?: string) {
  const ui = await ConfirmPage({ searchParams: Promise.resolve(token === undefined ? {} : { token }) } as never);
  return render(ui);
}

const fetchSpy = vi.fn();

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  vi.stubGlobal("fetch", fetchSpy);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  fetchSpy.mockReset();
  confirmWaitlistAction.mockReset();
});

describe("/pro/confirm", () => {
  it("GET shows a confirm button and changes nothing", async () => {
    await renderPage(createConfirmToken("ami@exemple.com", ENV.WAITLIST_SECRET));
    expect(screen.getByRole("button", { name: "Confirmer mon inscription" })).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(confirmWaitlistAction).not.toHaveBeenCalled();
  });

  it("POSTs the token when the button is pressed, then confirms", async () => {
    const token = createConfirmToken("ami@exemple.com", ENV.WAITLIST_SECRET);
    confirmWaitlistAction.mockResolvedValue({ status: "ok" });
    await renderPage(token);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Confirmer mon inscription" }));
    });
    expect(await screen.findByText("C'est confirmé.")).toBeTruthy();
    expect((confirmWaitlistAction.mock.calls[0][1] as FormData).get("token")).toBe(token);
  });

  it("shows why a link cannot be used, without a button", async () => {
    await renderPage("forged.token");
    expect(screen.getByText("Ce lien n'est pas valide.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();

    await renderPage(createConfirmToken("ami@exemple.com", ENV.WAITLIST_SECRET, Date.now() - 49 * 3600_000));
    expect(screen.getByText("Ce lien a expiré.")).toBeTruthy();
    cleanup();

    await renderPage();
    expect(screen.getByText("Ce lien n'est pas valide.")).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports an expired link found at POST time", async () => {
    confirmWaitlistAction.mockResolvedValue({ status: "expired" });
    await renderPage(createConfirmToken("ami@exemple.com", ENV.WAITLIST_SECRET));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Confirmer mon inscription" }));
    });
    expect(await screen.findByText("Ce lien a expiré.")).toBeTruthy();
  });

  it("says when a link was already used", async () => {
    confirmWaitlistAction.mockResolvedValue({ status: "used" });
    await renderPage(createConfirmToken("ami@exemple.com", ENV.WAITLIST_SECRET));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Confirmer mon inscription" }));
    });
    expect(await screen.findByText("Ce lien a déjà servi.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("fails closed with a short secret", async () => {
    vi.stubEnv("WAITLIST_SECRET", "too-short");
    await renderPage(createConfirmToken("ami@exemple.com", "too-short"));
    expect(screen.getByText("Inscriptions momentanément indisponibles.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("fails closed when a key is missing", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    await renderPage(createConfirmToken("ami@exemple.com", ENV.WAITLIST_SECRET));
    expect(screen.getByText("Inscriptions momentanément indisponibles.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
