"use server";

import { headers } from "next/headers";
import { clientIp, confirmWaitlist, joinWaitlist } from "@/lib/waitlist";
import { type ConfirmState, HONEYPOT_FIELD, type WaitlistState } from "./waitlist-state";

const field = (data: FormData, name: string) => {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
};

/** Form action of the Pro waitlist (used with useActionState). */
export async function joinWaitlistAction(_previous: WaitlistState, formData: FormData): Promise<WaitlistState> {
  const result = await joinWaitlist(field(formData, "email"), {
    ip: clientIp(await headers()),
    honeypot: field(formData, HONEYPOT_FIELD),
    stamp: field(formData, "stamp"),
  });
  return { status: result.ok ? "ok" : result.reason };
}

/** POST of /pro/confirm: the only place a contact becomes subscribed. */
export async function confirmWaitlistAction(_previous: ConfirmState, formData: FormData): Promise<ConfirmState> {
  const result = await confirmWaitlist(field(formData, "token"));
  return { status: result.ok ? "ok" : result.reason };
}
