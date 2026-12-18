"use client";

import { Link } from "@/i18n/navigation";
import { useActionState, useId } from "react";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Input } from "@/registry/dahomey/ui/input";
import { joinWaitlistAction } from "./actions";
import { MailIcon } from "./icons";
import { CTA_SILVER } from "./styles";
import { HONEYPOT_FIELD, INITIAL_WAITLIST_STATE } from "./waitlist-state";

const ERRORS = {
  invalid: "Cette adresse ne semble pas valide.",
  rate_limited: "Trop de tentatives d'un coup. Réessaie dans quelques minutes.",
  unavailable: "Inscriptions momentanément indisponibles. Réessaie un peu plus tard.",
} as const;

/** Waitlist sign-up. `stamp` is the signed render time, checked by the server (minimum 2 s). */
export function WaitlistForm({ stamp }: { stamp: string }) {
  const [state, action, pending] = useActionState(joinWaitlistAction, INITIAL_WAITLIST_STATE);
  const id = useId();

  if (state.status === "ok") {
    // Same message whether the address is new, pending or already confirmed.
    return (
      <p role="status" className="flex max-w-[460px] items-center gap-3 rounded-[10px] bg-surface-2 px-4 py-3 text-sm">
        <VerifiedBadge active size={22} />
        <span>Presque fini : confirme ton adresse depuis l&apos;e-mail qu&apos;on vient de t&apos;envoyer.</span>
      </p>
    );
  }

  const error = state.status === "idle" ? null : ERRORS[state.status];
  return (
    <form action={action} noValidate className="grid max-w-[460px] gap-2.5">
      <input type="hidden" name="stamp" value={stamp} />
      {/* Honeypot: hidden from people and assistive tech, filled in by naive bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-hp`}>Ne pas remplir</label>
        <input id={`${id}-hp`} type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="flex flex-col gap-2 min-[560px]:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Adresse e-mail
        </label>
        <div className="relative min-w-0 flex-1">
          <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="ton@e-mail.com"
            aria-invalid={state.status === "invalid" || undefined}
            aria-describedby={`${id}-consent ${id}-error`}
            className="h-11 rounded-[10px] pl-10"
          />
        </div>
        <Button
          type="submit"
          size="lg"
          loading={pending}
          loadingLabel="Inscription"
          className={cn("h-11 rounded-[10px]", CTA_SILVER)}
        >
          Rejoindre la liste d&apos;attente
        </Button>
      </div>
      <p id={`${id}-error`} aria-live="polite" className="empty:hidden text-[12.5px] text-[color-mix(in_srgb,var(--destructive)_80%,var(--foreground))]">
        {error}
      </p>
      <p id={`${id}-consent`} className="text-[12.5px] leading-relaxed text-muted-foreground">
        Ton adresse sert uniquement à t&apos;envoyer un e-mail de confirmation, puis à t&apos;annoncer l&apos;ouverture
        de Pro. Pas de spam, désinscription en un clic.{" "}
        <Link href="/confidentialite" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
          Confidentialité
        </Link>
      </p>
    </form>
  );
}
