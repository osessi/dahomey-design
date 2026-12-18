// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PDFDocument } from "pdf-lib";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { attendancePdf, markKey, slotTotals, type AttendanceMark } from "../attendance-pdf";
import { AttendanceSheet } from "../attendance-sheet";
import { DocumentVerify, normalizeCode } from "../document-verify";
import { applyEvent, createEnvelope } from "../envelope-machine";
import { EnvelopeStatus } from "../envelope-status";
import { qrMatrix, qrSvg, QrCard } from "../qr-card";
import { RecipientsEditor, validateRecipients } from "../recipients-editor";
import type { Recipient, SignatureValue } from "../sign-core";
import { inkLength, outlineToPath } from "../signature-export";
import { SignaturePad } from "../signature-pad";

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const SIG: SignatureValue = { mode: "type", png: PNG, svg: "<svg/>", width: 200, height: 80, ink: "#16181d", text: "Awa" };

beforeAll(() => {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  HTMLCanvasElement.prototype.getContext = (() => null) as never;
});
afterEach(cleanup);

const people: Recipient[] = [
  { id: "a", name: "Awa Dossou", email: "awa@example.com", role: "signer" },
  { id: "b", name: "Koffi Mensah", email: "koffi@example.com", role: "signer" },
];

describe("signature export helpers", () => {
  it("measures ink and closes outlines into a path", () => {
    expect(inkLength([{ pen: false, points: [[0, 0, 0.5], [3, 4, 0.5], [6, 8, 0.5]] }])).toBe(10);
    const d = outlineToPath([[0, 0], [10, 0], [10, 10]]);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
  });
});

describe("SignaturePad", () => {
  it("offers draw, type and upload, keeps adopt disabled while empty, and passes axe", async () => {
    const { container } = render(<SignaturePad onAdopt={() => {}} defaultName="Awa Dossou" />);
    expect(screen.getByRole("tab", { name: /Dessiner/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Taper/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Importer/ })).toBeTruthy();
    expect(screen.getByRole("img", { name: /Zone de signature/ })).toBeTruthy();
    expect((screen.getByTestId("signature-adopt") as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("radiogroup", { name: "Encre" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("RecipientsEditor", () => {
  it("validates names and e-mails, including repeats", () => {
    const errors = validateRecipients([...people, { id: "c", name: "", email: "awa@example.com", role: "cc" }, { id: "d", name: "X", email: "nope", role: "viewer" }]);
    expect(errors.a?.email).toBe("Adresse déjà utilisée");
    expect(errors.c).toEqual({ name: "Nom requis", email: "Adresse déjà utilisée" });
    expect(errors.d?.email).toBe("Adresse e-mail invalide");
    expect(errors.b).toBeUndefined();
  });

  it("moves a recipient down with the keyboard buttons and passes axe", async () => {
    const onChange = vi.fn();
    const { container } = render(<RecipientsEditor recipients={people} onChange={onChange} sequential onSequentialChange={() => {}} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Descendre" })[0]);
    expect(onChange).toHaveBeenCalledWith([people[1], people[0]]);
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("EnvelopeStatus", () => {
  it("fills the milestones as the envelope moves, and passes axe", async () => {
    let env = createEnvelope({ id: "ENV-1", title: "Accord", recipients: people, createdAt: "2026-12-03T08:00:00Z" });
    env = applyEvent(env, { type: "SEND", at: "2026-12-03T09:00:00Z" });
    env = applyEvent(env, { type: "SIGN", recipientId: "a", at: "2026-12-03T09:10:00Z" });
    const { container, rerender } = render(<EnvelopeStatus envelope={env} />);
    expect(screen.getByTestId("envelope-state").textContent).toContain("En attente");
    expect(screen.getByTestId("milestone-sent").dataset.done).toBe("true");
    expect(screen.getByTestId("milestone-viewed").dataset.done).toBe("true");
    expect(screen.getByTestId("milestone-signed").dataset.done).toBeUndefined();
    expect(screen.getByText("Signé par Awa Dossou")).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
    env = applyEvent(env, { type: "SIGN", recipientId: "b", at: "2026-12-03T10:00:00Z" });
    rerender(<EnvelopeStatus envelope={env} />);
    expect(screen.getByTestId("envelope-state").textContent).toContain("Terminé");
    expect(screen.getByTestId("milestone-completed").dataset.done).toBe("true");
  });
});

describe("DocumentVerify", () => {
  it("normalises the code, shows a stamped verdict for a valid one and a refusal otherwise", async () => {
    expect(normalizeCode(" att-2026/0412 ")).toBe("ATT-20260412");
    const verify = vi.fn(async (code: string) => (code === "OK-1" ? { status: "valid" as const, reference: "OK-1", fields: [{ label: "Bénéficiaire", value: "Awa Dossou" }] } : { status: "unknown" as const }));
    const { container } = render(<DocumentVerify verify={verify} scan={false} />);
    fireEvent.change(screen.getByTestId("verify-input"), { target: { value: "ok-1" } });
    await act(async () => fireEvent.click(screen.getByTestId("verify-submit")));
    await waitFor(() => expect(screen.getByTestId("verify-verdict").dataset.status).toBe("valid"));
    expect(verify).toHaveBeenCalledWith("OK-1");
    expect(screen.getByRole("img", { name: "Valide" })).toBeTruthy();
    expect(screen.getByText("Awa Dossou")).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
    fireEvent.change(screen.getByTestId("verify-input"), { target: { value: "nope" } });
    await act(async () => fireEvent.click(screen.getByTestId("verify-submit")));
    await waitFor(() => expect(screen.getByTestId("verify-verdict").dataset.status).toBe("unknown"));
  });
});

describe("QR card", () => {
  it("encodes a scannable matrix with a quiet zone and renders accessible actions", async () => {
    const m = qrMatrix("https://example.com/v?code=EMG-7K4Q");
    expect(m.size).toBeGreaterThanOrEqual(21);
    expect(m.dark(0, 0)).toBe(true); // finder pattern corner
    const svg = qrSvg("hello", { title: "<x>" });
    expect(svg).toContain('viewBox="0 0 29 29"'); // 21 modules + 2 × 4 quiet zone
    expect(svg).not.toContain("<x>");
    const { container } = render(<QrCard value="https://example.com" title="Émargement" code="EMG-7K4Q" />);
    expect(screen.getByRole("button", { name: "Afficher en grand : Émargement" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Télécharger en SVG" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("AttendanceSheet", () => {
  const slots = [
    { id: "am", label: "Matin", start: "09:00", end: "12:30" },
    { id: "pm", label: "Après-midi", start: "14:00", end: "17:30" },
  ];
  const participants = [
    { id: "p1", name: "Awa Dossou" },
    { id: "p2", name: "Koffi Mensah" },
  ];

  it("counts per slot, marks someone absent, and passes axe", async () => {
    const marks: Record<string, AttendanceMark | undefined> = { [markKey("p1", "am")]: { signature: SIG, at: "2026-12-03T08:55:00Z" } };
    expect(slotTotals("am", participants, marks)).toEqual({ present: 1, absent: 0, waiting: 1, total: 2 });
    const onMarks = vi.fn();
    const { container } = render(<AttendanceSheet session={{ title: "Atelier", date: "2026-12-03" }} slots={slots} participants={participants} marks={marks} onMarksChange={onMarks} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Marquer Koffi Mensah absent, Matin" })[0]);
    expect(onMarks).toHaveBeenCalledWith({ ...marks, [markKey("p2", "am")]: { absent: true } });
    expect(screen.getByRole("table")).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("exports a PDF with a page per eleven participants", async () => {
    const many = Array.from({ length: 13 }, (_, i) => ({ id: `p${i}`, name: `Participant ${i + 1}` }));
    const bytes = await attendancePdf({ title: "Atelier", date: "2026-12-03" }, slots, many, { [markKey("p0", "am")]: { signature: SIG, at: "2026-12-03T08:55:00Z" }, [markKey("p1", "pm")]: { absent: true } });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getWidth()).toBeGreaterThan(doc.getPage(0).getHeight());
  });
});
