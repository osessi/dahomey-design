/*
 * The team: who is in it, with which role, who is still invited, and how many seats are left.
 * Invite several people at once (addresses pasted in any form, checked as you type, one role
 * for all, each role explained); change a role in place; resend or cancel an invitation;
 * remove someone behind a confirmation. The team can never lose its last owner: that control
 * is disabled and says why. Every change is announced.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { fold, parseEmails, relativeTime, wouldOrphan, type AppLocale } from "@/components/dahomey/app/app-core";
import { Avatar, DANGER, FIELD, FOCUS, GHOST, ICON_BUTTON, Icon, LiveRegion, Modal, PILL, PRIMARY, Rosette, SECONDARY, tone, useControllableState, useNow } from "@/components/dahomey/app/app-ui";

/** The time of an action, read when the action happens. */
const stamp = () => Date.now();

export type TeamRole = { id: string; label: string; description?: string };
export type TeamMember = {
  id: string;
  name?: string;
  email: string;
  role: string;
  status?: "active" | "invited";
  /** Last activity, or when the invitation was sent. */
  at?: Date | string | number;
  avatar?: string;
};

export type TeamMembersLabels = {
  title: string;
  seats: (used: number, total: number) => string;
  invite: string;
  search: string;
  you: string;
  invited: (when: string) => string;
  active: (when: string) => string;
  resend: string;
  cancel: string;
  remove: string;
  role: (name: string) => string;
  lastOwner: string;
  emails: string;
  emailsHint: string;
  invalid: (list: string) => string;
  send: (n: number) => string;
  close: string;
  confirmRemove: (name: string) => string;
  confirmRemoveText: string;
  empty: string;
  seatsFull: string;
  announce: { invited: (n: number) => string; removed: (name: string) => string; role: (name: string, role: string) => string; resent: (email: string) => string };
};

const LABELS: TeamMembersLabels = {
  title: "Membres",
  seats: (u, t) => `${u} sur ${t} places`,
  invite: "Inviter",
  search: "Chercher un membre",
  you: "Vous",
  invited: (w) => `Invitation envoyée ${w}`,
  active: (w) => `Actif ${w}`,
  resend: "Renvoyer l'invitation",
  cancel: "Annuler l'invitation",
  remove: "Retirer de l'équipe",
  role: (n) => `Rôle de ${n}`,
  lastOwner: "L'équipe garde au moins un propriétaire.",
  emails: "Adresses e-mail",
  emailsHint: "Colle plusieurs adresses, séparées par des virgules, des espaces ou des retours à la ligne.",
  invalid: (l) => `Adresses à corriger : ${l}`,
  send: (n) => (n > 1 ? `Envoyer ${n} invitations` : "Envoyer l'invitation"),
  close: "Annuler",
  confirmRemove: (n) => `Retirer ${n} de l'équipe ?`,
  confirmRemoveText: "Son accès s'arrête tout de suite. Ce qu'il a créé reste dans l'espace.",
  empty: "Personne ne correspond à cette recherche.",
  seatsFull: "Toutes les places sont prises.",
  announce: {
    invited: (n) => (n > 1 ? `${n} invitations envoyées` : "Invitation envoyée"),
    removed: (n) => `${n} a été retiré de l'équipe`,
    role: (n, r) => `${n} est maintenant ${r}`,
    resent: (e) => `Invitation renvoyée à ${e}`,
  },
};

export type TeamMembersProps = {
  roles: TeamRole[];
  members?: TeamMember[];
  defaultMembers?: TeamMember[];
  onMembersChange?: (members: TeamMember[]) => void;
  /** Your own id: marked « Vous », and you cannot remove yourself here. */
  currentUserId?: string;
  /** Seats of the plan; leave it out for no limit. */
  seats?: number;
  /** The role picked by default in the invitation. */
  defaultInviteRole?: string;
  onInvite?: (emails: string[], role: string) => void;
  onResend?: (member: TeamMember) => void;
  locale?: AppLocale;
  labels?: Partial<TeamMembersLabels>;
  className?: string;
};

export function TeamMembers({ roles, members: value, defaultMembers = [], onMembersChange, currentUserId, seats, defaultInviteRole, onInvite, onResend, locale = "fr", labels: labelsProp, className }: TeamMembersProps) {
  const labels = { ...LABELS, ...labelsProp };
  const [members, setMembers] = useControllableState(value, defaultMembers, onMembersChange);
  const [query, setQuery] = React.useState("");
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [emails, setEmails] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState(defaultInviteRole ?? roles[roles.length - 1]?.id ?? "");
  const [removing, setRemoving] = React.useState<TeamMember | null>(null);
  const [message, setMessage] = React.useState("");
  const now = useNow(60_000);
  const id = React.useId();

  const used = members.length;
  const left = seats === undefined ? Infinity : seats - used;
  const parsed = parseEmails(emails);
  const fresh = parsed.valid.filter((e) => !members.some((m) => m.email.toLowerCase() === e));
  const tooMany = fresh.length > left;
  const roleLabel = (r: string) => roles.find((x) => x.id === r)?.label ?? r;
  const nameOf = (m: TeamMember) => m.name ?? m.email;
  const shown = members.filter((m) => !query || fold(`${m.name ?? ""} ${m.email} ${roleLabel(m.role)}`).includes(fold(query)));

  const sendInvites = () => {
    if (!fresh.length || tooMany) return;
    const at = stamp();
    setMembers([...members, ...fresh.map((email, i) => ({ id: `inv-${at}-${i}`, email, role: inviteRole, status: "invited" as const, at }))]);
    onInvite?.(fresh, inviteRole);
    setMessage(labels.announce.invited(fresh.length));
    setEmails("");
    setInviteOpen(false);
  };

  return (
    <section data-slot="team-members" aria-labelledby={`${id}-title`} className={cn("grid gap-3", className)}>
      <header className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-[15px] font-semibold tracking-[-0.01em]">
            {labels.title}
          </h2>
          {seats !== undefined && (
            <div className="mt-1.5 flex items-center gap-2.5">
              <span className="h-1 w-28 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
                <span className="block h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${Math.min(100, (used / seats) * 100)}%` }} />
              </span>
              <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">{labels.seats(used, seats)}</span>
            </div>
          )}
        </div>
        <label className="relative w-full sm:w-56">
          <span className="sr-only">{labels.search}</span>
          <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.search} className={cn(FIELD, "h-8 pl-8")} />
        </label>
        <button type="button" onClick={() => setInviteOpen(true)} disabled={left <= 0} title={left <= 0 ? labels.seatsFull : undefined} className={PRIMARY}>
          <Icon.plus className="size-3.5" />
          {labels.invite}
        </button>
      </header>

      <ul className="grid gap-px overflow-hidden rounded-xl bg-surface-1">
        {shown.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-muted-foreground">{labels.empty}</li>}
        {shown.map((m) => {
          const me = m.id === currentUserId;
          const invited = m.status === "invited";
          const locked = wouldOrphan(members, m.id);
          return (
            <li key={m.id} className="group/m flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-surface-2/40 sm:flex-nowrap">
              <Avatar name={nameOf(m)} src={m.avatar} size={32} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate text-[13.5px] font-medium">
                  <span className="truncate">{invited ? m.email : nameOf(m)}</span>
                  {me && <span className={PILL}>{labels.you}</span>}
                  {invited && (
                    <span className={PILL} style={tone("var(--brand-2)")}>
                      <Icon.mail className="size-3" />
                      {locale === "fr" ? "Invité" : "Invited"}
                    </span>
                  )}
                </p>
                <p className="truncate text-[12px] text-muted-foreground">
                  {!invited && <span>{m.email}</span>}
                  {m.at !== undefined && (
                    <span>
                      {!invited && " · "}
                      {invited ? labels.invited(relativeTime(m.at, now, locale)) : labels.active(relativeTime(m.at, now, locale))}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <select
                  aria-label={labels.role(nameOf(m))}
                  value={m.role}
                  disabled={locked}
                  title={locked ? labels.lastOwner : undefined}
                  onChange={(e) => {
                    const role = e.target.value;
                    if (wouldOrphan(members, m.id, role)) return;
                    setMembers(members.map((x) => (x.id === m.id ? { ...x, role } : x)));
                    setMessage(labels.announce.role(nameOf(m), roleLabel(role)));
                  }}
                  className={cn(FIELD, "h-8 w-[152px] pr-7")}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <span className="flex w-[68px] justify-end gap-1">
                {invited ? (
                  <>
                    <button
                      type="button"
                      aria-label={`${labels.resend} : ${m.email}`}
                      title={labels.resend}
                      className={ICON_BUTTON}
                      onClick={() => {
                        setMembers(members.map((x) => (x.id === m.id ? { ...x, at: stamp() } : x)));
                        onResend?.(m);
                        setMessage(labels.announce.resent(m.email));
                      }}
                    >
                      <Icon.send className="size-3.5" />
                    </button>
                    <button type="button" aria-label={`${labels.cancel} : ${m.email}`} title={labels.cancel} className={ICON_BUTTON} onClick={() => setRemoving(m)}>
                      <Icon.close className="size-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    aria-label={`${labels.remove} : ${nameOf(m)}`}
                    title={locked ? labels.lastOwner : labels.remove}
                    disabled={locked || me}
                    className={cn(ICON_BUTTON, "hover:text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]")}
                    onClick={() => setRemoving(m)}
                  >
                    <Icon.trash className="size-3.5" />
                  </button>
                )}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <LiveRegion message={message} />

      <Modal
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title={labels.invite}
        description={seats !== undefined ? labels.seats(used, seats) : undefined}
        footer={
          <>
            <button type="button" className={SECONDARY} onClick={() => setInviteOpen(false)}>
              {labels.close}
            </button>
            <button type="button" className={PRIMARY} disabled={!fresh.length || tooMany} onClick={sendInvites}>
              <Icon.send className="size-3.5" />
              {labels.send(Math.max(1, fresh.length))}
            </button>
          </>
        }
      >
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-emails`} className="text-[13px] font-medium">
              {labels.emails}
            </label>
            <textarea
              id={`${id}-emails`}
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              rows={3}
              placeholder="afi@exemple.bj, kossi@exemple.bj"
              aria-describedby={`${id}-emails-hint`}
              aria-invalid={parsed.invalid.length > 0 || tooMany || undefined}
              className={cn(FIELD, "h-auto resize-none py-2 leading-relaxed")}
            />
            <p id={`${id}-emails-hint`} className={cn("text-[12px] leading-relaxed", parsed.invalid.length || tooMany ? "text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]" : "text-muted-foreground")}>
              {tooMany ? labels.seatsFull : parsed.invalid.length ? labels.invalid(parsed.invalid.join(", ")) : labels.emailsHint}
            </p>
            {fresh.length > 0 && (
              <ul className="flex flex-wrap gap-1.5" aria-label={labels.emails}>
                {fresh.map((e) => (
                  <li key={e} className="inline-flex h-6 items-center gap-1.5 rounded-full bg-surface-2 pr-2.5 pl-1 text-[12px]">
                    <Avatar name={e} size={18} />
                    {e}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <fieldset className="grid gap-1.5">
            <legend className="mb-1.5 text-[13px] font-medium">{locale === "fr" ? "Rôle" : "Role"}</legend>
            {roles.map((r) => (
              <label
                key={r.id}
                className={cn("flex cursor-pointer items-start gap-3 rounded-lg p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring", inviteRole === r.id ? "bg-surface-3" : "bg-surface-2/60 hover:bg-surface-2")}
              >
                <input type="radio" name={`${id}-role`} value={r.id} checked={inviteRole === r.id} onChange={() => setInviteRole(r.id)} className="sr-only" />
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center">{inviteRole === r.id ? <Rosette size={16} /> : <span className="size-3.5 rounded-full bg-surface-3 inset-ring-1 inset-ring-[var(--faint,var(--muted-foreground))]/40" />}</span>
                <span className="grid gap-0.5">
                  <span className="text-[13px] font-medium">{r.label}</span>
                  {r.description && <span className="text-[12px] leading-relaxed text-muted-foreground">{r.description}</span>}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
      </Modal>

      <Modal
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        role="alertdialog"
        size="sm"
        title={removing ? (removing.status === "invited" ? labels.cancel : labels.confirmRemove(nameOf(removing))) : ""}
        description={removing?.status === "invited" ? removing.email : labels.confirmRemoveText}
        footer={
          <>
            <button type="button" className={cn(GHOST, FOCUS)} onClick={() => setRemoving(null)}>
              {labels.close}
            </button>
            <button
              type="button"
              className={DANGER}
              onClick={() => {
                if (!removing) return;
                setMembers(members.filter((x) => x.id !== removing.id));
                setMessage(labels.announce.removed(nameOf(removing)));
                setRemoving(null);
              }}
            >
              {removing?.status === "invited" ? labels.cancel : labels.remove}
            </button>
          </>
        }
      />
    </section>
  );
}
