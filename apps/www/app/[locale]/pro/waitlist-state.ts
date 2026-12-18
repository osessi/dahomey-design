export type WaitlistState = { status: "idle" | "ok" | "invalid" | "unavailable" | "rate_limited" };
export const INITIAL_WAITLIST_STATE: WaitlistState = { status: "idle" };

export type ConfirmState = { status: "idle" | "ok" | "invalid" | "expired" | "used" | "unavailable" };
export const INITIAL_CONFIRM_STATE: ConfirmState = { status: "idle" };

/** Name of the honeypot field: tempting for bots, hidden from people. */
export const HONEYPOT_FIELD = "website";
