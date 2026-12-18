/*
 * The life of an envelope (a document sent for signature), as a pure state machine.
 *
 *   draft ──send──▶ pending ──(every action taken)──▶ completed
 *                     │  ├──decline──▶ declined
 *                     │  └──void─────▶ voided
 *
 * Each recipient moves on its own: waiting (its turn has not come, in signing
 * order) → sent → viewed → signed. Signers and approvers sign; viewers only have
 * to open the document; people in copy receive it once the envelope completes.
 * Every accepted event is written to the history, which is what a timeline shows.
 */

import type { Recipient, RecipientRole } from "./sign-core";

export type RecipientState = "waiting" | "sent" | "viewed" | "signed" | "declined";
export type EnvelopeState = "draft" | "pending" | "completed" | "declined" | "voided";

export type EnvelopeRecipient = Recipient & {
  state: RecipientState;
  /** Signing order, from 1. Equal numbers sign in parallel. */
  order: number;
  sentAt?: string;
  viewedAt?: string;
  signedAt?: string;
  declinedAt?: string;
};

export type EnvelopeEventType = "sent" | "viewed" | "signed" | "declined" | "completed" | "voided";
export type HistoryEntry = { type: EnvelopeEventType; at: string; recipientId?: string; reason?: string };

export type Envelope = {
  id: string;
  title: string;
  state: EnvelopeState;
  /** Recipients sign in `order`; when false everybody receives it at once. */
  sequential: boolean;
  recipients: EnvelopeRecipient[];
  history: HistoryEntry[];
  createdAt: string;
  completedAt?: string;
};

export type EnvelopeEvent =
  | { type: "SEND"; at: string }
  | { type: "VIEW"; recipientId: string; at: string }
  | { type: "SIGN"; recipientId: string; at: string }
  | { type: "DECLINE"; recipientId: string; at: string; reason?: string }
  | { type: "VOID"; at: string; reason?: string };

export class EnvelopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvelopeError";
  }
}

const ACTS: Record<RecipientRole, "sign" | "view" | "none"> = { signer: "sign", approver: "sign", viewer: "view", cc: "none" };

/** Whether a recipient has done what is asked of them. */
export function hasActed(r: EnvelopeRecipient): boolean {
  const act = ACTS[r.role];
  if (act === "sign") return r.state === "signed";
  if (act === "view") return r.state === "viewed" || r.state === "signed";
  return true;
}

/** A new envelope, in draft. Recipients sign in the order given unless `order` says otherwise. */
export function createEnvelope(input: {
  id: string;
  title: string;
  recipients: (Recipient & { order?: number })[];
  sequential?: boolean;
  createdAt: string;
}): Envelope {
  return {
    id: input.id,
    title: input.title,
    state: "draft",
    sequential: input.sequential ?? true,
    recipients: input.recipients.map((r, i) => ({ ...r, order: r.order ?? i + 1, state: "waiting" })),
    history: [],
    createdAt: input.createdAt,
  };
}

/** The recipients whose turn it is: the lowest order that still has someone to act. */
function currentRound(recipients: EnvelopeRecipient[], sequential: boolean): number | null {
  const open = recipients.filter((r) => ACTS[r.role] !== "none" && !hasActed(r));
  if (open.length === 0) return null;
  return sequential ? Math.min(...open.map((r) => r.order)) : Infinity;
}

/** Sends the document to everyone whose turn has come (and who has not received it yet). */
function release(env: Envelope, at: string): Envelope {
  const round = currentRound(env.recipients, env.sequential);
  if (round === null) return env;
  const history = [...env.history];
  const recipients = env.recipients.map((r) => {
    if (r.state !== "waiting" || ACTS[r.role] === "none" || r.order > round) return r;
    history.push({ type: "sent", at, recipientId: r.id });
    return { ...r, state: "sent" as const, sentAt: at };
  });
  return { ...env, recipients, history };
}

/** Closes the envelope when every action has been taken; people in copy then receive it. */
function settle(env: Envelope, at: string): Envelope {
  if (env.state !== "pending" || !env.recipients.every(hasActed)) return env;
  const history = [...env.history];
  const recipients = env.recipients.map((r) => {
    if (ACTS[r.role] !== "none" || r.state !== "waiting") return r;
    history.push({ type: "sent", at, recipientId: r.id });
    return { ...r, state: "sent" as const, sentAt: at };
  });
  history.push({ type: "completed", at });
  return { ...env, state: "completed", recipients, history, completedAt: at };
}

function recipientOf(env: Envelope, id: string): EnvelopeRecipient {
  const r = env.recipients.find((x) => x.id === id);
  if (!r) throw new EnvelopeError(`Unknown recipient ${id}`);
  return r;
}

const update = (env: Envelope, id: string, patch: Partial<EnvelopeRecipient>): EnvelopeRecipient[] =>
  env.recipients.map((r) => (r.id === id ? { ...r, ...patch } : r));

/** Whether an event is accepted in the current state. */
export function canApply(env: Envelope, event: EnvelopeEvent): boolean {
  try {
    applyEvent(env, event);
    return true;
  } catch {
    return false;
  }
}

/** The next state. Throws an EnvelopeError for an event the current state refuses. */
export function applyEvent(env: Envelope, event: EnvelopeEvent): Envelope {
  switch (event.type) {
    case "SEND": {
      if (env.state !== "draft") throw new EnvelopeError("Only a draft can be sent");
      if (!env.recipients.some((r) => ACTS[r.role] === "sign")) throw new EnvelopeError("An envelope needs at least one signer or approver");
      const sent: Envelope = { ...env, state: "pending", history: [...env.history] };
      return settle(release(sent, event.at), event.at);
    }
    case "VIEW": {
      if (env.state !== "pending") throw new EnvelopeError("The envelope is not open for signature");
      const r = recipientOf(env, event.recipientId);
      if (r.state === "waiting") throw new EnvelopeError("This recipient has not received the document yet");
      if (r.state !== "sent") return env; // Opening it again changes nothing.
      const next: Envelope = {
        ...env,
        recipients: update(env, r.id, { state: "viewed", viewedAt: event.at }),
        history: [...env.history, { type: "viewed", at: event.at, recipientId: r.id }],
      };
      return settle(release(next, event.at), event.at);
    }
    case "SIGN": {
      if (env.state !== "pending") throw new EnvelopeError("The envelope is not open for signature");
      const r = recipientOf(env, event.recipientId);
      if (ACTS[r.role] !== "sign") throw new EnvelopeError("This recipient does not sign");
      if (r.state === "waiting") throw new EnvelopeError("It is not this recipient's turn yet");
      if (r.state === "signed") throw new EnvelopeError("Already signed");
      const history = [...env.history];
      // Signing implies having opened the document.
      if (r.state === "sent") history.push({ type: "viewed", at: event.at, recipientId: r.id });
      history.push({ type: "signed", at: event.at, recipientId: r.id });
      const next: Envelope = {
        ...env,
        recipients: update(env, r.id, { state: "signed", viewedAt: r.viewedAt ?? event.at, signedAt: event.at }),
        history,
      };
      return settle(release(next, event.at), event.at);
    }
    case "DECLINE": {
      if (env.state !== "pending") throw new EnvelopeError("The envelope is not open for signature");
      const r = recipientOf(env, event.recipientId);
      if (ACTS[r.role] !== "sign") throw new EnvelopeError("This recipient does not sign");
      if (r.state === "waiting" || r.state === "signed") throw new EnvelopeError("This recipient cannot decline now");
      return {
        ...env,
        state: "declined",
        recipients: update(env, r.id, { state: "declined", declinedAt: event.at }),
        history: [...env.history, { type: "declined", at: event.at, recipientId: r.id, reason: event.reason }],
      };
    }
    case "VOID": {
      if (env.state !== "pending" && env.state !== "draft") throw new EnvelopeError("A closed envelope cannot be voided");
      return { ...env, state: "voided", history: [...env.history, { type: "voided", at: event.at, reason: event.reason }] };
    }
  }
}

/** The recipients who can act right now (open the document and sign it). */
export function activeRecipients(env: Envelope): EnvelopeRecipient[] {
  if (env.state !== "pending") return [];
  return env.recipients.filter((r) => (r.state === "sent" || r.state === "viewed") && ACTS[r.role] !== "none" && !hasActed(r));
}

/** Progress for a badge: how many of the people who must act have acted. */
export function envelopeProgress(env: Envelope): { acted: number; total: number } {
  const actors = env.recipients.filter((r) => ACTS[r.role] !== "none");
  return { acted: actors.filter(hasActed).length, total: actors.length };
}

export const ENVELOPE_LABELS: Record<EnvelopeState, string> = {
  draft: "Brouillon",
  pending: "En attente",
  completed: "Terminé",
  declined: "Refusé",
  voided: "Annulé",
};

export const RECIPIENT_STATE_LABELS: Record<RecipientState, string> = {
  waiting: "En attente de son tour",
  sent: "Envoyé",
  viewed: "Consulté",
  signed: "Signé",
  declined: "Refusé",
};
