// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { ApiKeys } from "../api-keys";
import { AppShell } from "../app-shell";
import { AuditLog, type AuditEntry } from "../audit-log";
import { FeatureGate } from "../feature-gate";
import { NavRail, NavRailItem, NavRailSection } from "../nav-rail";
import { NotificationCenter, type AppNotification } from "../notification-center";
import { NotificationPreferences } from "../notification-preferences";
import { OnboardingFlow } from "../onboarding-steps";
import { OtpInput } from "../otp-input";
import { SettingsLayout, SettingsPanel, SettingsRow, SettingsSection } from "../settings-layout";
import { SetupChecklist } from "../setup-checklist";
import { SuccessBurst } from "../success-burst";
import { TeamMembers } from "../team-members";
import { UnsavedChangesBar } from "../unsaved-changes-bar";
import { Webhooks } from "../webhooks";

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

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function Rail({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <NavRail collapsed={collapsed}>
      <NavRailSection title="Travail">
        <NavRailItem href="/" label="Accueil" icon={<svg />} active />
        <NavRailItem href="/messages" label="Messages" icon={<svg />} badge={3} />
        <NavRailItem href="/rapports" label="Rapports" icon={<svg />} soon />
      </NavRailSection>
    </NavRail>
  );
}

describe("NavRail", () => {
  it("marks the page, names counts and rows not available yet, has no axe violations", async () => {
    const { container } = render(<Rail />);
    expect(screen.getByRole("link", { name: "Accueil" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: /^Messages,\s?3$/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Rapports,\s?Bientôt$/ }).getAttribute("aria-disabled")).toBe("true");
    expect(await violations(container)).toEqual([]);
  });

  it("walks the rows with the arrows, Home and End", () => {
    render(<Rail />);
    const home = screen.getByRole("link", { name: "Accueil" });
    home.focus();
    fireEvent.keyDown(home, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /^Messages,\s?3$/ }));
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /^Rapports,\s?Bientôt$/ }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(home);
  });

  it("keeps a name on every glyph when collapsed", () => {
    render(<Rail collapsed />);
    expect(screen.getByRole("link", { name: "Accueil" })).toBeTruthy();
    expect(screen.queryByText("Travail")?.classList.contains("sr-only")).toBe(true);
  });
});

describe("AppShell", () => {
  it("folds the sidebar with its button and Ctrl+B, and keeps the choice", () => {
    render(
      <AppShell brand={<span>Atelier</span>} navigation={<Rail />} storageKey="dh-test">
        <p>Contenu</p>
      </AppShell>,
    );
    const toggle = screen.getByRole("button", { name: "Replier le menu" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Déplier le menu" }).getAttribute("aria-expanded")).toBe("false");
    expect(window.localStorage.getItem("dh-test")).toBe("collapsed");
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(screen.getByRole("button", { name: "Replier le menu" })).toBeTruthy();
    expect(window.localStorage.getItem("dh-test")).toBe("expanded");
    expect(screen.getByRole("complementary", { name: "Navigation" })).toBeTruthy();
  });
});

describe("OtpInput", () => {
  it("keeps one real field, cleans what is typed and calls onComplete once", async () => {
    const done = vi.fn();
    const { container } = render(<OtpInput label="Code reçu par SMS" onComplete={done} />);
    const input = screen.getByRole("textbox", { name: "Code reçu par SMS" });
    expect(input.getAttribute("autocomplete")).toBe("one-time-code");
    fireEvent.change(input, { target: { value: "48 26-1" } });
    expect((input as HTMLInputElement).value).toBe("48261");
    expect(done).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "482 615 9" } });
    expect((input as HTMLInputElement).value).toBe("482615");
    expect(done).toHaveBeenCalledWith("482615");
    expect(done).toHaveBeenCalledTimes(1);
    expect(await violations(container)).toEqual([]);
  });

  it("says a refused code", () => {
    render(<OtpInput label="Code" defaultValue="111111" invalid />);
    expect(screen.getByRole("textbox", { name: "Code" }).getAttribute("aria-invalid")).toBe("true");
  });
});

const NOTES: AppNotification[] = [
  { id: "1", title: "Kossi t'a mentionnée", at: Date.now() - 60_000, kind: "mention" },
  { id: "2", title: "Facture payée", at: Date.now() - 3_600_000, kind: "success" },
  { id: "3", title: "Codjo a rejoint l'espace", at: Date.now() - 4 * 86_400_000, read: true },
];

describe("NotificationCenter", () => {
  it("names the unread count, marks all as read, archives", async () => {
    const user = userEvent.setup();
    render(<NotificationCenter defaultNotifications={NOTES} />);
    await user.click(screen.getByRole("button", { name: "Notifications, 2 non lues" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Aujourd'hui")).toBeTruthy();
    await user.click(within(dialog).getByRole("tab", { name: /Non lues/ }));
    expect(within(dialog).getByText("Kossi t'a mentionnée")).toBeTruthy();
    expect(within(dialog).queryByText("Codjo a rejoint l'espace")).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "Tout marquer comme lu" }));
    expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
    expect(within(dialog).getByText("Tout est lu.")).toBeTruthy();
    await user.click(within(dialog).getByRole("tab", { name: "Toutes" }));
    await user.click(within(dialog).getByRole("button", { name: "Archiver : Facture payée" }));
    await waitFor(() => expect(within(dialog).queryByText("Facture payée")).toBeNull());
  });

  it("announces a notification that arrives", () => {
    const { rerender } = render(<NotificationCenter notifications={NOTES} />);
    rerender(<NotificationCenter notifications={[{ id: "4", title: "Nouveau devis", at: Date.now() }, ...NOTES]} />);
    expect(screen.getByRole("status").textContent).toBe("Nouvelle notification : Nouveau devis");
    expect(screen.getByRole("button", { name: "Notifications, 3 non lues" })).toBeTruthy();
  });
});

describe("SettingsLayout", () => {
  it("is a vertical tab list: arrows change the section", async () => {
    const { container } = render(
      <SettingsLayout
        sections={[
          { id: "profil", label: "Profil" },
          { id: "securite", label: "Sécurité" },
        ]}
      >
        <SettingsPanel id="profil">
          <SettingsSection title="Profil">
            <SettingsRow label="Nom" htmlFor="nom">
              <input id="nom" />
            </SettingsRow>
          </SettingsSection>
        </SettingsPanel>
        <SettingsPanel id="securite">
          <SettingsSection title="Connexion">
            <SettingsRow label="Double vérification">on</SettingsRow>
          </SettingsSection>
        </SettingsPanel>
      </SettingsLayout>,
    );
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical");
    expect(screen.getByRole("tabpanel", { name: "Profil" })).toBeTruthy();
    expect(screen.getByLabelText("Nom")).toBeTruthy();
    const tab = screen.getByRole("tab", { name: "Profil" });
    tab.focus();
    fireEvent.keyDown(tab, { key: "ArrowDown" });
    expect(screen.getByRole("tab", { name: "Sécurité" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel", { name: "Sécurité" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });
});

describe("NotificationPreferences", () => {
  it("turns a channel on for every event, keeps locked and unavailable ones", async () => {
    const change = vi.fn();
    const { container } = render(
      <NotificationPreferences
        channels={[
          { id: "app", label: "Dans l'app" },
          { id: "email", label: "E-mail" },
          { id: "sms", label: "SMS", available: false, reason: "Ajoute un numéro" },
        ]}
        events={[
          { id: "mention", label: "Mentions" },
          { id: "login", label: "Nouvelle connexion", locked: ["email"] },
        ]}
        defaultValue={{ matrix: { mention: ["app"] }, quiet: { enabled: false, from: "22:00", to: "07:00" }, digest: "instant" }}
        onValueChange={change}
      />,
    );
    const column = screen.getByRole("checkbox", { name: "E-mail pour tous les évènements" });
    expect(screen.getByRole("checkbox", { name: "E-mail pour « Nouvelle connexion »" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("checkbox", { name: "E-mail pour « Nouvelle connexion »" }).getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(column);
    expect(change.mock.calls.at(-1)![0].matrix.mention).toEqual(["app", "email"]);
    expect(screen.getByRole("checkbox", { name: "SMS pour « Mentions »" }).getAttribute("aria-disabled")).toBe("true");
    expect(await violations(container)).toEqual([]);
  });
});

const ROLES = [
  { id: "owner", label: "Propriétaire" },
  { id: "member", label: "Membre" },
];

describe("TeamMembers", () => {
  it("never lets the last owner go, and invites several addresses at once", async () => {
    const user = userEvent.setup();
    const invite = vi.fn();
    render(
      <TeamMembers
        roles={ROLES}
        currentUserId="a"
        seats={5}
        onInvite={invite}
        defaultMembers={[
          { id: "a", name: "Afi Mensah", email: "afi@exemple.bj", role: "owner" },
          { id: "b", name: "Kossi Adjovi", email: "kossi@exemple.bj", role: "member" },
        ]}
      />,
    );
    expect((screen.getByRole("combobox", { name: "Rôle de Afi Mensah" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("combobox", { name: "Rôle de Kossi Adjovi" }) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByText("2 sur 5 places")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Inviter" }));
    const box = await screen.findByRole("textbox", { name: "Adresses e-mail" });
    await user.type(box, "fifame@exemple.bj, codjo@exemple.bj, kossi@exemple.bj");
    await user.click(screen.getByRole("button", { name: "Envoyer 2 invitations" }));
    expect(invite).toHaveBeenCalledWith(["fifame@exemple.bj", "codjo@exemple.bj"], "member");
    expect(screen.getByText("4 sur 5 places")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Renvoyer l'invitation : fifame@exemple.bj" })).toBeTruthy();
  });
});

describe("ApiKeys", () => {
  it("asks for a name and a permission, then shows the secret once", async () => {
    const user = userEvent.setup();
    render(<ApiKeys scopes={[{ id: "contacts:read", label: "Lire les contacts" }]} />);
    await user.click(screen.getByRole("button", { name: "Créer une clé" }));
    await user.click(screen.getByRole("button", { name: "Créer la clé" }));
    expect(screen.getByText("Donne un nom que ton équipe reconnaîtra.")).toBeTruthy();
    expect(screen.getByText("Choisis au moins une permission.")).toBeTruthy();
    await user.type(screen.getByRole("textbox", { name: "Nom" }), "Zapier");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Créer la clé" }));
    const secret = (await screen.findByText(/^dh_live_/, { selector: "[data-secret]" })).textContent!;
    expect(secret).toMatch(/^dh_live_\w{32}$/);
    await user.click(screen.getByRole("button", { name: "C'est noté" }));
    await waitFor(() => expect(screen.queryByText(secret)).toBeNull());
    expect(screen.getByText(`${secret.slice(0, 12)}…`)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Révoquer Zapier" }));
    await user.click(await screen.findByRole("button", { name: "Révoquer la clé" }));
    expect(screen.queryByRole("button", { name: "Révoquer Zapier" })).toBeNull();
  });
});

describe("Webhooks", () => {
  it("says why an address is refused", async () => {
    const user = userEvent.setup();
    render(<Webhooks events={[{ id: "invoice.paid", label: "Facture payée" }]} />);
    await user.click(screen.getByRole("button", { name: "Ajouter un point d'arrivée" }));
    const field = await screen.findByRole("textbox", { name: "Adresse" });
    await user.type(field, "http://exemple.bj/hooks");
    await user.tab();
    expect((await screen.findByRole("alert")).textContent).toMatch(/https:\/\//);
    await user.clear(field);
    await user.type(field, "https://exemple.bj/hooks");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(await screen.findByText(/^whsec_/, { selector: "[data-secret]" })).toBeTruthy();
  });
});

const now = Date.now();
const LOG: AuditEntry[] = [
  { id: "1", at: now - 60_000, actor: { name: "Afi Mensah" }, action: "member.invite", summary: "a invité Kossi" },
  { id: "2", at: now - 120_000, actor: { name: "Fifamè Dossou" }, action: "key.revoke", summary: "a révoqué une clé" },
  { id: "3", at: now - 180_000, actor: null, action: "invoice.update", summary: "a passé la facture à payée", before: { status: "envoyée" }, after: { status: "payée" } },
];

describe("AuditLog", () => {
  it("filters by nature and by accent-free search, and opens the full record", async () => {
    const user = userEvent.setup();
    const { container } = render(<AuditLog entries={LOG} />);
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("button", { name: /^Suppressions/ }));
    expect(screen.getByText("a révoqué une clé")).toBeTruthy();
    expect(screen.queryByText("a invité Kossi")).toBeNull();
    await user.click(screen.getByRole("button", { name: /^Tout/ }));
    await user.type(screen.getByRole("searchbox"), "fifame");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    await user.clear(screen.getByRole("searchbox"));
    await user.click(screen.getByText("a passé la facture à payée"));
    const panel = await screen.findByRole("dialog");
    expect(within(panel).getByText("envoyée")).toBeTruthy();
    expect(within(panel).getByText("payée")).toBeTruthy();
  });
});

describe("SetupChecklist", () => {
  it("counts required steps only and says when everything is ready", async () => {
    const { container, rerender } = render(
      <SetupChecklist
        title="Bien démarrer"
        items={[
          { id: "a", label: "Profil", status: "done" },
          { id: "b", label: "Équipe", status: "current" },
          { id: "c", label: "App", status: "optional" },
        ]}
      />,
    );
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("1");
    expect(bar.getAttribute("aria-valuemax")).toBe("2");
    expect(screen.getByText("Équipe").closest("li")?.getAttribute("aria-current")).toBe("step");
    expect(await violations(container)).toEqual([]);
    const dismiss = vi.fn();
    rerender(
      <SetupChecklist
        title="Bien démarrer"
        onDismiss={dismiss}
        items={[
          { id: "a", label: "Profil", status: "done" },
          { id: "b", label: "Équipe", status: "done" },
        ]}
      />,
    );
    expect(screen.getByText("Tout est prêt")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Masquer" }));
    expect(dismiss).toHaveBeenCalled();
  });
});

describe("OnboardingFlow", () => {
  it("blocks Continue until the stage is ready, moves focus to each new title, and lets an optional stage be skipped", async () => {
    const user = userEvent.setup();
    const finish = vi.fn();
    function Flow() {
      const [name, setName] = React.useState("");
      return (
        <OnboardingFlow
          onFinish={finish}
          steps={[
            { id: "espace", label: "Espace", title: "Nomme ton espace", canContinue: name.length > 1, content: <input aria-label="Nom" value={name} onChange={(e) => setName(e.target.value)} /> },
            { id: "equipe", label: "Équipe", title: "Invite ton équipe", optional: true, content: <p>Adresses</p> },
            { id: "fin", label: "Fin", title: "Tout est prêt", content: <p>Fin</p> },
          ]}
        />
      );
    }
    const { container } = render(<Flow />);
    expect((screen.getByRole("button", { name: "Continuer" }) as HTMLButtonElement).disabled).toBe(true);
    expect(await violations(container)).toEqual([]);
    await user.type(screen.getByRole("textbox", { name: "Nom" }), "Atelier");
    await user.click(screen.getByRole("button", { name: "Continuer" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Invite ton équipe" })));
    expect(screen.getByRole("button", { name: /Espace, étape 1 sur 3, terminée/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Passer" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Tout est prêt" })).toBeTruthy());
    await user.click(screen.getByRole("button", { name: "Terminer" }));
    expect(finish).toHaveBeenCalled();
  });
});

describe("UnsavedChangesBar", () => {
  it("shows only while dirty, saves with Ctrl+S and tracks the promise", async () => {
    let resolve!: () => void;
    const save = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const { rerender } = render(<UnsavedChangesBar dirty={false} onSave={save} warnOnLeave={false} />);
    expect(screen.queryByRole("region")).toBeNull();
    rerender(<UnsavedChangesBar dirty count={2} onSave={save} warnOnLeave={false} />);
    expect(screen.getByRole("status").textContent).toBe("Modifications non enregistrées (2)");
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });
    expect(save).toHaveBeenCalledTimes(1);
    expect((await screen.findByRole("button", { name: /Enregistrement…/ }) as HTMLButtonElement).disabled).toBe(true);
    await act(async () => resolve());
    expect((screen.getByRole("button", { name: /^Enregistrer/ }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe("FeatureGate", () => {
  it("never renders the content before access is confirmed", async () => {
    let answer!: (ok: boolean) => void;
    const check = () => new Promise<boolean>((r) => (answer = r));
    render(
      <FeatureGate check={check} title="Rapports avancés" message="Croise tes ventes." plan={{ name: "Pro", benefits: ["Export CSV"] }}>
        <p>Rapport secret</p>
      </FeatureGate>,
    );
    expect(screen.queryByText("Rapport secret")).toBeNull();
    expect(screen.getByRole("status", { name: "Vérification de l'accès…" })).toBeTruthy();
    await act(async () => answer(false));
    expect(screen.getByRole("heading", { name: "Rapports avancés" })).toBeTruthy();
    expect(screen.getByText("Rapport secret").closest("[inert]")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Passer au plan Pro" }));
    expect(await screen.findByText("Export CSV")).toBeTruthy();
  });

  it("shows the content once allowed, and a retry when the check fails", async () => {
    const { rerender } = render(
      <FeatureGate allowed title="t" message="m">
        <p>Rapport</p>
      </FeatureGate>,
    );
    expect(screen.getByText("Rapport").closest("[inert]")).toBeNull();
    rerender(
      <FeatureGate check={() => Promise.reject(new Error("réseau"))} title="t" message="m">
        <p>Rapport</p>
      </FeatureGate>,
    );
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Rapport")).toBeNull();
    expect(screen.getByRole("button", { name: "Réessayer" })).toBeTruthy();
  });
});

describe("SuccessBurst", () => {
  it("says the success in a status region", async () => {
    const { container } = render(<SuccessBurst title="Paiement reçu" description="1 250 000 FCFA" />);
    expect(screen.getByRole("status").textContent).toContain("Paiement reçu");
    expect(await violations(container)).toEqual([]);
  });
});
