import { describe, expect, it } from "vitest";
import { activeRecipients, applyEvent, canApply, createEnvelope, envelopeProgress, EnvelopeError, type Envelope } from "../envelope-machine";

const T = (m: number) => new Date(Date.UTC(2026, 11, 3, 9, m)).toISOString();

function envelope(sequential = true): Envelope {
  return createEnvelope({
    id: "env_1",
    title: "Accord",
    sequential,
    createdAt: T(0),
    recipients: [
      { id: "a", name: "Awa", email: "awa@example.com", role: "signer" },
      { id: "b", name: "Koffi", email: "koffi@example.com", role: "approver" },
      { id: "v", name: "Lecteur", email: "l@example.com", role: "viewer" },
      { id: "c", name: "Copie", email: "c@example.com", role: "cc" },
    ],
  });
}

describe("envelope state machine", () => {
  it("starts as a draft that nobody has received", () => {
    const env = envelope();
    expect(env.state).toBe("draft");
    expect(env.recipients.every((r) => r.state === "waiting")).toBe(true);
    expect(env.recipients.map((r) => r.order)).toEqual([1, 2, 3, 4]);
  });

  it("in signing order, sends to the first recipient only", () => {
    const env = applyEvent(envelope(), { type: "SEND", at: T(1) });
    expect(env.state).toBe("pending");
    expect(env.recipients.map((r) => r.state)).toEqual(["sent", "waiting", "waiting", "waiting"]);
    expect(activeRecipients(env).map((r) => r.id)).toEqual(["a"]);
    expect(env.history).toEqual([{ type: "sent", at: T(1), recipientId: "a" }]);
  });

  it("in parallel, sends to everyone who acts at once (not to people in copy)", () => {
    const env = applyEvent(envelope(false), { type: "SEND", at: T(1) });
    expect(env.recipients.map((r) => r.state)).toEqual(["sent", "sent", "sent", "waiting"]);
  });

  it("walks sent → viewed → signed, releasing the next one, then completes and copies", () => {
    let env = applyEvent(envelope(), { type: "SEND", at: T(1) });
    env = applyEvent(env, { type: "VIEW", recipientId: "a", at: T(2) });
    expect(env.recipients[0].state).toBe("viewed");
    env = applyEvent(env, { type: "VIEW", recipientId: "a", at: T(3) }); // again: no change
    expect(env.history.filter((h) => h.type === "viewed")).toHaveLength(1);
    env = applyEvent(env, { type: "SIGN", recipientId: "a", at: T(4) });
    expect(env.recipients.map((r) => r.state)).toEqual(["signed", "sent", "waiting", "waiting"]);
    // Signing without opening first still records the view.
    env = applyEvent(env, { type: "SIGN", recipientId: "b", at: T(5) });
    expect(env.history.slice(-3).map((h) => h.type)).toEqual(["viewed", "signed", "sent"]);
    expect(env.state).toBe("pending");
    env = applyEvent(env, { type: "VIEW", recipientId: "v", at: T(6) });
    expect(env.state).toBe("completed");
    expect(env.completedAt).toBe(T(6));
    expect(env.recipients.find((r) => r.id === "c")?.state).toBe("sent");
    expect(env.history.at(-1)).toEqual({ type: "completed", at: T(6) });
    expect(envelopeProgress(env)).toEqual({ acted: 3, total: 3 });
  });

  it("refuses events out of turn or out of state", () => {
    const draft = envelope();
    expect(() => applyEvent(draft, { type: "SIGN", recipientId: "a", at: T(1) })).toThrow(EnvelopeError);
    const sent = applyEvent(draft, { type: "SEND", at: T(1) });
    expect(canApply(sent, { type: "SEND", at: T(2) })).toBe(false);
    expect(canApply(sent, { type: "SIGN", recipientId: "b", at: T(2) })).toBe(false); // not their turn
    expect(canApply(sent, { type: "SIGN", recipientId: "v", at: T(2) })).toBe(false); // viewers do not sign
    expect(canApply(sent, { type: "SIGN", recipientId: "nobody", at: T(2) })).toBe(false);
    const signed = applyEvent(sent, { type: "SIGN", recipientId: "a", at: T(2) });
    expect(canApply(signed, { type: "SIGN", recipientId: "a", at: T(3) })).toBe(false);
  });

  it("needs a signer to be sent", () => {
    const env = createEnvelope({ id: "e", title: "t", createdAt: T(0), recipients: [{ id: "c", name: "C", email: "c@x", role: "cc" }] });
    expect(() => applyEvent(env, { type: "SEND", at: T(1) })).toThrow(/signer/);
  });

  it("ends on a decline or a void, and closed envelopes refuse everything", () => {
    const sent = applyEvent(envelope(), { type: "SEND", at: T(1) });
    const declined = applyEvent(sent, { type: "DECLINE", recipientId: "a", at: T(2), reason: "Montant erroné" });
    expect(declined.state).toBe("declined");
    expect(declined.history.at(-1)).toMatchObject({ type: "declined", reason: "Montant erroné" });
    expect(canApply(declined, { type: "VOID", at: T(3) })).toBe(false);
    const voided = applyEvent(sent, { type: "VOID", at: T(2) });
    expect(voided.state).toBe("voided");
    expect(activeRecipients(voided)).toEqual([]);
  });
});
