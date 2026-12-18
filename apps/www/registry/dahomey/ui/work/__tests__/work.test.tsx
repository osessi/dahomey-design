// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Amount } from "../amount";
import { CurrencyInput } from "../currency-input";
import { emptyInvoice, InvoiceEditor } from "../invoice-editor";
import { InvoicePdfButton } from "../invoice-pdf";
import { IssueList, type Issue } from "../issue-list";
import { Kanban, type KanbanCardData } from "../kanban";
import { PaymentCardForm } from "../payment-card";
import { TransactionsTable, type Transaction } from "../transactions-table";
import type { Invoice } from "../work-core";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
const plain = (s: string | null) => (s ?? "").replace(/[\u00a0\u202f]/g, " ");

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

/* ---------------------------------------------------------------- kanban */

const COLUMNS = [
  { id: "todo", title: "À faire" },
  { id: "doing", title: "En cours", limit: 1 },
  { id: "done", title: "Terminé" },
];
const CARDS: KanbanCardData[] = [
  { id: "a", column: "todo", title: "Écrire la page", ref: "T-1", priority: "high" },
  { id: "b", column: "todo", title: "Photos", assignee: { name: "Afi Mensah" } },
  { id: "c", column: "doing", title: "Logo" },
];

describe("Kanban", () => {
  it("draws named columns with their counts and limits, and has no axe violations", async () => {
    const { container } = render(<Kanban columns={COLUMNS} defaultItems={CARDS} />);
    expect(screen.getByRole("group", { name: "Tableau" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "À faire" })).toBeTruthy();
    expect(screen.getByLabelText("1 sur 1 cartes")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Déplacer « Écrire la page »" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("moves a card from its menu, offering only the columns that accept it", async () => {
    const user = userEvent.setup();
    const onItemsChange = vi.fn();
    render(<Kanban columns={COLUMNS} defaultItems={CARDS} onItemsChange={onItemsChange} canMove={(card, to) => (to === "done" && !(card as KanbanCardData).assignee ? "Assigne d'abord la carte" : true)} />);
    // « En cours » is full and « Terminé » refuses an unassigned card: the card has nowhere to go, so no menu.
    expect(screen.queryByRole("button", { name: "Déplacer « Écrire la page » vers une autre colonne" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Déplacer « Photos » vers une autre colonne" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "Terminé" }));
    const last = onItemsChange.mock.calls.at(-1)![0] as KanbanCardData[];
    expect(last.find((c) => c.id === "b")!.column).toBe("done");
    expect(within(screen.getByRole("region", { name: "Terminé" })).getByText("Photos")).toBeTruthy();
    expect(screen.getAllByRole("status").some((s) => /Photos.*Terminé/.test(s.textContent ?? ""))).toBe(true);
  });

  it("adds a card at the foot of a column with Enter, and folds a column", async () => {
    const user = userEvent.setup();
    render(<Kanban columns={COLUMNS} defaultItems={CARDS} />);
    await user.click(screen.getByRole("button", { name: "Ajouter une carte dans « Terminé »" }));
    await user.keyboard("Nouvelle carte{Enter}");
    expect(within(screen.getByRole("region", { name: "Terminé" })).getByText("Nouvelle carte")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Ajouter une carte dans « En cours »" }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole("button", { name: "Replier « À faire »" }));
    expect(screen.getByRole("button", { name: "Déplier « À faire »" }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Écrire la page")).toBeNull();
  });
});

/* ------------------------------------------------------------ issue list */

const STATUSES = [
  { id: "todo", label: "À faire", kind: "todo" as const },
  { id: "doing", label: "En cours", kind: "progress" as const },
  { id: "done", label: "Terminé", kind: "done" as const },
];
const ISSUES: Issue[] = [
  { id: "1", ref: "T-1", title: "Panier faux", status: "doing", priority: "urgent", assignee: "afi", due: "2026-12-10" },
  { id: "2", ref: "T-2", title: "Traduire les fiches", status: "todo", priority: "low", assignee: null },
  { id: "3", ref: "T-3", title: "Page d'erreur", status: "done", priority: "medium", assignee: "afi" },
];

describe("IssueList", () => {
  it("groups by status with counts, changes a status in place and announces it, no axe violations", async () => {
    const user = userEvent.setup();
    const onIssuesChange = vi.fn();
    const { container } = render(<IssueList statuses={STATUSES} people={[{ id: "afi", name: "Afi Mensah" }]} defaultIssues={ISSUES} onIssuesChange={onIssuesChange} today="2026-12-14" />);
    expect(screen.getByRole("heading", { name: /À faire\s*1/ })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole("button", { name: "État de « Traduire les fiches »" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "En cours" }));
    expect((onIssuesChange.mock.calls.at(-1)![0] as Issue[]).find((i) => i.id === "2")!.status).toBe("doing");
    expect(screen.getByRole("heading", { name: /En cours\s*2/ })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("passe à En cours");
  });

  it("regroups by priority, filters without accents and adds to a group with its value", async () => {
    const user = userEvent.setup();
    const onIssuesChange = vi.fn();
    render(<IssueList statuses={STATUSES} defaultIssues={ISSUES} onIssuesChange={onIssuesChange} />);
    await user.click(screen.getByRole("radio", { name: "Priorité" }));
    expect(screen.getByRole("heading", { name: /Urgente\s*1/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Ajouter un ticket dans « Urgente »" }));
    await user.keyboard("Nouveau ticket{Enter}");
    expect((onIssuesChange.mock.calls.at(-1)![0] as Issue[]).at(-1)).toMatchObject({ title: "Nouveau ticket", priority: "urgent", status: "todo" });
    await user.type(screen.getByRole("searchbox"), "erreur");
    expect(screen.getByText("Page d'erreur")).toBeTruthy();
    expect(screen.queryByText("Panier faux")).toBeNull();
  });
});

/* ---------------------------------------------------------------- money */

describe("CurrencyInput", () => {
  it("keeps minor units, reads both decimal marks, formats on blur, steps with arrows", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<CurrencyInput aria-label="Prix" defaultValue={null} onValueChange={onValueChange} min={0} />);
    const input = screen.getByRole("textbox", { name: "Prix" }) as HTMLInputElement;
    await user.click(input);
    await user.keyboard("1 234,5");
    expect(onValueChange).toHaveBeenLastCalledWith(123450);
    await user.tab();
    expect(plain(input.value)).toBe("1 234,50");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(123550);
    await user.clear(input);
    await user.keyboard("1,234.56");
    expect(onValueChange).toHaveBeenLastCalledWith(123456);
  });

  it("says when the amount is out of bounds", async () => {
    const { container } = render(<CurrencyInput aria-label="Acompte" value={5000} max={1000} />);
    const input = screen.getByRole("textbox", { name: "Acompte" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(plain(screen.getByText(/Au plus/).textContent)).toBe("Au plus 10,00 €.");
    expect(await violations(container)).toEqual([]);
  });
});

describe("Amount", () => {
  it("prints exact amounts without animation, with a true minus", () => {
    render(
      <>
        <Amount value={123456} animate={false} />
        <Amount value={-4200} animate={false} tone="signed" />
        <Amount value={15000} currency="XOF" animate={false} />
      </>,
    );
    expect(screen.getByText((_, el) => plain(el?.textContent ?? "") === "1 234,56 €" && el?.tagName === "SPAN")).toBeTruthy();
    expect(screen.getByText((_, el) => plain(el?.textContent ?? "") === "−42,00 €" && el?.tagName === "SPAN")).toBeTruthy();
    expect(screen.getByText((_, el) => /^15 000 F\s?CFA$/.test(plain(el?.textContent ?? "")) && el?.tagName === "SPAN")).toBeTruthy();
  });
});

/* -------------------------------------------------------------- invoice */

const INVOICE: Invoice = {
  ...emptyInvoice(),
  number: "F-2026-0042",
  issueDate: "2026-12-14",
  dueDate: "2027-01-13",
  from: { name: "Atelier Ganvié", details: "Lyon" },
  to: { name: "Maison Kpètè", details: "Nantes" },
  lines: [
    { id: "l1", description: "Logo", quantity: 1, unitPrice: 100000, vatRate: 20 },
    { id: "l2", description: "Livre", quantity: 2, unitPrice: 1000, vatRate: 5.5 },
  ],
};

describe("InvoiceEditor", () => {
  it("names every field, totals per rate, recomputes as a quantity changes, no axe violations", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<InvoiceEditor defaultValue={INVOICE} onValueChange={onValueChange} />);
    expect(screen.getByRole("article", { name: "Facture F-2026-0042" })).toBeTruthy();
    expect(plain(screen.getByText("TVA 20 %").nextElementSibling!.textContent)).toBe("200,00 €");
    expect(plain(screen.getByText("TVA 5,5 %").nextElementSibling!.textContent)).toBe("1,10 €");
    const qty = screen.getByRole("textbox", { name: "Qté, ligne 1" });
    await user.click(qty);
    await user.keyboard("{Control>}a{/Control}2,5");
    expect((onValueChange.mock.calls.at(-1)![0] as Invoice).lines[0].quantity).toBe(2.5);
    expect(plain(screen.getByText("Sous-total HT").nextElementSibling!.textContent)).toBe("2 520,00 €");
    expect(await violations(container)).toEqual([]);
  });

  it("adds and removes lines, applies a discount, moves prices to another currency", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InvoiceEditor defaultValue={INVOICE} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "Ajouter une ligne" }));
    expect(screen.getByRole("listitem", { name: "Ligne 3" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Supprimer la ligne 3" }));
    expect(screen.queryByRole("listitem", { name: "Ligne 3" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Ajouter une remise" }));
    expect(plain(screen.getByText("Total HT").nextElementSibling!.textContent)).toBe("918,00 €");
    await user.click(screen.getByRole("button", { name: "Devise : EUR" }));
    await user.click(await screen.findByRole("menuitemradio", { name: /XOF/ }));
    const last = onValueChange.mock.calls.at(-1)![0] as Invoice;
    expect(last.currency).toBe("XOF");
    expect(last.lines.map((l) => l.unitPrice)).toEqual([1000, 10]);
  });
});

describe("InvoicePdfButton", () => {
  it("renders a real PDF and hands it over", async () => {
    const user = userEvent.setup();
    const onRendered = vi.fn();
    render(<InvoicePdfButton invoice={{ ...INVOICE, notes: "Merci\u202e\u0000 !" }} download={false} onRendered={onRendered} mentions={["SIREN 000 000 000"]} />);
    await user.click(screen.getByRole("button", { name: "Télécharger le PDF" }));
    await waitFor(() => expect(onRendered).toHaveBeenCalled(), { timeout: 20_000 });
    const blob = onRendered.mock.calls[0][0] as Blob;
    expect(blob.type).toBe("application/pdf");
    const head = new TextDecoder().decode(new Uint8Array(await blob.arrayBuffer()).slice(0, 5));
    expect(head).toBe("%PDF-");
    expect(screen.getByRole("status").textContent).toBe("PDF prêt");
  }, 30_000);
});

/* --------------------------------------------------------- transactions */

const ROWS: Transaction[] = [
  { id: "1", date: "2026-12-01", description: "Loyer", amount: -85000, category: "loyer" },
  { id: "2", date: "2026-12-03", description: "Virement Kpètè", amount: 240000, category: null, status: "pending" },
  { id: "3", date: "2026-12-02", description: "=CMD|' /C calc'!A0", amount: -1200, category: null },
];
const CATS = [
  { id: "loyer", label: "Loyer" },
  { id: "ventes", label: "Ventes" },
];

describe("TransactionsTable", () => {
  it("is a sortable table with totals, no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<TransactionsTable categories={CATS} defaultTransactions={ROWS} />);
    expect(screen.getByRole("table", { name: "Opérations" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: /Date/ }).getAttribute("aria-sort")).toBe("descending");
    await user.click(screen.getByRole("button", { name: /Montant/ }));
    expect(screen.getByRole("columnheader", { name: /Montant/ }).getAttribute("aria-sort")).toBe("ascending");
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows[0].textContent).toContain("Loyer");
    expect(await violations(container)).toEqual([]);
  });

  it("filters money in, categorises a selection, exports a CSV that neutralises formulas", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    const onChange = vi.fn();
    render(<TransactionsTable categories={CATS} defaultTransactions={ROWS} onTransactionsChange={onChange} onExport={onExport} />);
    await user.click(screen.getByRole("radio", { name: "Entrées" }));
    expect(screen.getAllByRole("row")).toHaveLength(2);
    await user.click(screen.getByRole("radio", { name: "Tout" }));
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner « Virement Kpètè »" }));
    expect((screen.getByRole("checkbox", { name: "Sélectionner les opérations affichées" }) as HTMLInputElement).indeterminate).toBe(true);
    await user.click(screen.getByRole("button", { name: "Catégoriser" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "Ventes" }));
    expect((onChange.mock.calls.at(-1)![0] as Transaction[]).find((t) => t.id === "2")!.category).toBe("ventes");
    await user.click(screen.getByRole("button", { name: "Exporter 1" }));
    expect(onExport).toHaveBeenCalledWith([expect.objectContaining({ id: "2" })]);
  });

  it("downloads a CSV whose formula cells cannot run", async () => {
    const user = userEvent.setup();
    let csv = "";
    const createObjectURL = vi.fn((b: Blob) => {
      void b.text().then((t) => (csv = t));
      return "blob:x";
    });
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    render(<TransactionsTable categories={CATS} defaultTransactions={ROWS} />);
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    await waitFor(() => expect(csv).not.toBe(""));
    expect(click).toHaveBeenCalled();
    expect(csv).toContain(`'=CMD|' /C calc'!A0`);
    expect(csv).toContain(",-850,");
    expect(csv).toContain(",2400,");
    click.mockRestore();
  });
});

/* ---------------------------------------------------------- payment card */

describe("PaymentCardForm", () => {
  it("detects the network, flips for the code, checks everything before sending, no axe violations", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { container } = render(<PaymentCardForm amount={4900} onSubmit={onSubmit} now={new Date(2026, 11, 14)} />);
    const pay = screen.getByRole("button", { name: /Payer 49,00/ });
    await user.click(pay);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByLabelText("Numéro de carte"));
    expect(screen.getByText("Ce numéro de carte n'est pas valide.")).toBeTruthy();
    await user.type(screen.getByLabelText("Numéro de carte"), "4242424242424242");
    expect((screen.getByLabelText("Numéro de carte") as HTMLInputElement).value).toBe("4242 4242 4242 4242");
    expect(container.querySelector("[data-issuer]")!.getAttribute("data-issuer")).toBe("visa");
    await user.type(screen.getByLabelText("Nom sur la carte"), "Afi Mensah");
    await user.type(screen.getByLabelText("Expiration"), "1125");
    expect(screen.getByText("Cette carte a expiré.")).toBeTruthy();
    await user.clear(screen.getByLabelText("Expiration"));
    await user.type(screen.getByLabelText("Expiration"), "1229");
    await user.type(screen.getByLabelText("Code de sécurité"), "123");
    expect(await violations(container)).toEqual([]);
    await user.click(pay);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ number: "4242424242424242", name: "Afi Mensah", expiry: "12/29", cvc: "123", issuer: "visa", last4: "4242" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Paiement accepté"));
  });

  it("asks four digits for American Express", async () => {
    const user = userEvent.setup();
    render(<PaymentCardForm />);
    await user.type(screen.getByLabelText("Numéro de carte"), "378282246310005");
    expect((screen.getByLabelText("Numéro de carte") as HTMLInputElement).value).toBe("3782 822463 10005");
    expect(screen.getByText("4 chiffres au dos")).toBeTruthy();
    act(() => {
      fireEvent.change(screen.getByLabelText("Code de sécurité"), { target: { value: "12345" } });
    });
    expect((screen.getByLabelText("Code de sécurité") as HTMLInputElement).value).toBe("1234");
  });
});
