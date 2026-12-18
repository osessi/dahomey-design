/*
 * Webhook endpoints: where events are sent, which ones, whether they arrive.
 *
 * Each endpoint shows its address, the events it receives, an on/off switch and its last
 * deliveries as a strip of marks (arrived, refused) with the success rate. Its history opens
 * in place: event, answer, time taken, attempt, and Resend on a failed one. « Envoyer un test »
 * posts a test event through your `onTest`. Adding one checks the address as you leave the
 * field (https, public, no password in it) and says why in words; the signing secret is then
 * shown once. « Vérifier la signature » holds the few lines a receiver needs.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/dahomey/checkbox";
import { Switch } from "@/components/dahomey/switch";
import { URL_PROBLEMS, clock, endpointProblem, generateSecret, relativeTime, successRate, type AppLocale } from "@/components/dahomey/app/app-core";
import { CopyButton, DANGER, DANGER_GHOST, FIELD, FOCUS, Field, GHOST, Icon, LiveRegion, Modal, PILL, PRIMARY, SECONDARY, tone, useControllableState, useNow } from "@/components/dahomey/app/app-ui";

export type WebhookEvent = { id: string; label: string; description?: string };
export type WebhookDelivery = { id: string; event: string; ok: boolean; /** HTTP status; 0 when no answer came. */ status: number; at: Date | string | number; durationMs?: number; attempt?: number };
export type WebhookEndpoint = { id: string; url: string; description?: string; events: string[]; enabled: boolean; createdAt?: Date | string | number; deliveries?: WebhookDelivery[] };

export type WebhooksProps = {
  events: WebhookEvent[];
  endpoints?: WebhookEndpoint[];
  defaultEndpoints?: WebhookEndpoint[];
  onEndpointsChange?: (endpoints: WebhookEndpoint[]) => void;
  /** Creates the endpoint on your server and answers its signing secret once. */
  onCreate?: (input: { url: string; description: string; events: string[] }) => Promise<{ endpoint: WebhookEndpoint; secret: string }>;
  /** Sends a test event and answers the delivery. Without it, no test button. */
  onTest?: (endpoint: WebhookEndpoint) => Promise<WebhookDelivery>;
  /** Sends a failed delivery again. Without it, no Resend. */
  onRedeliver?: (endpoint: WebhookEndpoint, delivery: WebhookDelivery) => Promise<WebhookDelivery>;
  /** The header the receiver reads, in the verification snippet. */
  signatureHeader?: string;
  locale?: AppLocale;
  className?: string;
};

const answer = (d: WebhookDelivery, fr: boolean) => (d.status === 0 ? (fr ? "Pas de réponse" : "No answer") : `${d.status}`);

export function Webhooks({ events, endpoints: value, defaultEndpoints = [], onEndpointsChange, onCreate, onTest, onRedeliver, signatureHeader = "Webhook-Signature", locale = "fr", className }: WebhooksProps) {
  const fr = locale === "fr";
  const [list, setList] = useControllableState(value, defaultEndpoints, onEndpointsChange);
  const [open, setOpen] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [url, setUrl] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const [description, setDescription] = React.useState("");
  const [chosen, setChosen] = React.useState<string[]>(() => events.map((e) => e.id));
  const [secret, setSecret] = React.useState<{ url: string; secret: string } | null>(null);
  const [removing, setRemoving] = React.useState<WebhookEndpoint | null>(null);
  const [pending, setPending] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  const now = useNow();
  const id = React.useId();
  const problem = endpointProblem(url);
  const shownProblem = touched && problem ? URL_PROBLEMS[locale][problem] : null;

  const update = (endpointId: string, change: (e: WebhookEndpoint) => WebhookEndpoint) => setList(list.map((e) => (e.id === endpointId ? change(e) : e)));

  const add = async () => {
    setTouched(true);
    if (problem || !chosen.length) return;
    const input = { url: url.trim(), description: description.trim(), events: events.filter((e) => chosen.includes(e.id)).map((e) => e.id) };
    const made = onCreate
      ? await onCreate(input)
      : { endpoint: { id: `wh-${Date.now()}`, ...input, enabled: true, createdAt: Date.now(), deliveries: [] }, secret: generateSecret("whsec", 32) };
    setList([made.endpoint, ...list]);
    setAdding(false);
    setUrl("");
    setTouched(false);
    setDescription("");
    setChosen(events.map((e) => e.id));
    setSecret({ url: made.endpoint.url, secret: made.secret });
  };

  const run = async (endpoint: WebhookEndpoint, job: () => Promise<WebhookDelivery>, key: string) => {
    setPending(key);
    try {
      const d = await job();
      update(endpoint.id, (e) => ({ ...e, deliveries: [d, ...(e.deliveries ?? [])] }));
      setOpen(endpoint.id);
      setMessage(d.ok ? (fr ? `Évènement reçu, réponse ${d.status}` : `Event received, answer ${d.status}`) : fr ? `Échec de l'envoi : ${answer(d, fr)}` : `Delivery failed: ${answer(d, fr)}`);
    } finally {
      setPending(null);
    }
  };

  const example = `import { createHmac, timingSafeEqual } from "node:crypto"

// header: the ${signatureHeader} value (t=…,v1=…); body: the raw body as received
export function verify(header, body, secret) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")))
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false
  const expected = createHmac("sha256", secret).update(\`\${parts.t}.\${body}\`).digest()
  const given = Buffer.from(parts.v1 ?? "", "hex")
  return given.length === expected.length && timingSafeEqual(given, expected)
}`;

  return (
    <section data-slot="webhooks" aria-labelledby={`${id}-title`} className={cn("grid gap-3", className)}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="text-[15px] font-semibold tracking-[-0.01em]">
            Webhooks
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{fr ? "Tes serveurs reçoivent un appel signé à chaque évènement choisi." : "Your servers get a signed call on each chosen event."}</p>
        </div>
        <button type="button" className={PRIMARY} onClick={() => setAdding(true)}>
          <Icon.plus className="size-3.5" />
          {fr ? "Ajouter un point d'arrivée" : "Add endpoint"}
        </button>
      </header>

      {list.length === 0 && (
        <div className="grid place-items-center gap-2 rounded-xl bg-surface-1 px-6 py-10 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-muted-foreground">
            <Icon.webhook />
          </span>
          <p className="text-[13.5px] font-medium">{fr ? "Aucun point d'arrivée" : "No endpoint yet"}</p>
          <p className="max-w-[44ch] text-[12.5px] text-muted-foreground">{fr ? "Ajoute l'adresse d'un serveur pour recevoir les évènements au moment où ils arrivent." : "Add a server address to receive events as they happen."}</p>
        </div>
      )}

      <ul className="grid gap-2">
        {list.map((ep) => {
          const deliveries = ep.deliveries ?? [];
          const rate = successRate(deliveries);
          const expanded = open === ep.id;
          const last = deliveries.slice(0, 24).reverse();
          return (
            <li key={ep.id} className={cn("overflow-hidden rounded-xl bg-surface-1 transition-opacity", !ep.enabled && "opacity-70")}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="truncate font-mono text-[12.5px] text-foreground" title={ep.url}>
                    {ep.url}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
                    {ep.description && <span className="mr-1">{ep.description}</span>}
                    {ep.events.slice(0, 3).map((e) => (
                      <span key={e} className={cn(PILL, "font-mono text-[10.5px]")}>
                        {e}
                      </span>
                    ))}
                    {ep.events.length > 3 && <span className={PILL}>+{ep.events.length - 3}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 items-end gap-[2px]" aria-hidden="true">
                    {last.map((d) => (
                      <span key={d.id} className={cn("w-[3px] rounded-full", d.ok ? "h-4 bg-[var(--brand-3)]" : "h-6 bg-destructive")} />
                    ))}
                    {last.length === 0 && <span className="text-[11.5px] text-muted-foreground">{fr ? "Rien d'envoyé" : "Nothing sent"}</span>}
                  </span>
                  {rate !== null && (
                    <span className="font-mono text-[12px] tabular-nums" style={{ color: rate >= 95 ? "var(--foreground)" : "color-mix(in oklab, var(--destructive), var(--foreground) 25%)" }}>
                      {rate} %<span className="sr-only">{fr ? ` d'envois réussis sur ${deliveries.length}` : ` successful out of ${deliveries.length}`}</span>
                    </span>
                  )}
                  <Switch
                    checked={ep.enabled}
                    onCheckedChange={(v) => {
                      update(ep.id, (e) => ({ ...e, enabled: v }));
                      setMessage(v ? (fr ? "Point d'arrivée activé" : "Endpoint enabled") : fr ? "Point d'arrivée en pause" : "Endpoint paused");
                    }}
                    aria-label={fr ? `Envoyer à ${ep.url}` : `Send to ${ep.url}`}
                  />
                </div>
                <div className="flex w-full items-center gap-1 sm:w-auto">
                  <button type="button" aria-expanded={expanded} aria-controls={`${id}-${ep.id}-log`} onClick={() => setOpen(expanded ? null : ep.id)} className={GHOST}>
                    <Icon.chevronRight className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-90")} />
                    {fr ? "Historique" : "History"}
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{deliveries.length}</span>
                  </button>
                  {onTest && (
                    <button type="button" disabled={!ep.enabled || pending !== null} onClick={() => void run(ep, () => onTest(ep), `test-${ep.id}`)} className={GHOST}>
                      <Icon.send className={cn("size-3.5", pending === `test-${ep.id}` && "animate-pulse")} />
                      {fr ? "Envoyer un test" : "Send test"}
                    </button>
                  )}
                  <button type="button" onClick={() => setRemoving(ep)} aria-label={fr ? `Supprimer ${ep.url}` : `Delete ${ep.url}`} className={cn(DANGER_GHOST, "ml-auto size-8 px-0")}>
                    <Icon.trash className="size-3.5" />
                  </button>
                </div>
              </div>
              <div id={`${id}-${ep.id}-log`} hidden={!expanded} className="bg-surface-2/40 px-2 py-2">
                {deliveries.length === 0 ? (
                  <p className="px-2 py-3 text-[12.5px] text-muted-foreground">{fr ? "Aucun envoi pour l'instant." : "No delivery yet."}</p>
                ) : (
                  <table className="w-full text-[12.5px]">
                    <caption className="sr-only">{fr ? `Envois vers ${ep.url}` : `Deliveries to ${ep.url}`}</caption>
                    <thead className="text-left text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">
                      <tr>
                        <th scope="col" className="px-2 py-1.5 font-semibold">
                          {fr ? "Évènement" : "Event"}
                        </th>
                        <th scope="col" className="px-2 py-1.5 font-semibold">
                          {fr ? "Réponse" : "Answer"}
                        </th>
                        <th scope="col" className="hidden px-2 py-1.5 font-semibold sm:table-cell">
                          {fr ? "Durée" : "Time"}
                        </th>
                        <th scope="col" className="px-2 py-1.5 font-semibold">
                          {fr ? "Quand" : "When"}
                        </th>
                        <th scope="col" className="w-0 px-2 py-1.5">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {deliveries.slice(0, 8).map((d) => (
                        <tr key={d.id} className="rounded-md">
                          <td className="px-2 py-1.5 font-mono text-[11.5px]">{d.event}</td>
                          <td className="px-2 py-1.5">
                            <span className={PILL} style={tone(d.ok ? "var(--brand-3)" : "var(--destructive)")}>
                              {answer(d, fr)}
                            </span>
                            {d.attempt && d.attempt > 1 && <span className="ml-1.5 text-[11px] text-muted-foreground">{fr ? `essai ${d.attempt}` : `attempt ${d.attempt}`}</span>}
                          </td>
                          <td className="hidden px-2 py-1.5 font-mono text-[11.5px] text-muted-foreground tabular-nums sm:table-cell">{d.durationMs !== undefined ? `${d.durationMs} ms` : "—"}</td>
                          <td className="px-2 py-1.5 text-muted-foreground tabular-nums" title={clock(d.at, locale)}>
                            {relativeTime(d.at, now, locale)}
                          </td>
                          <td className="px-2 py-1 text-right">
                            {!d.ok && onRedeliver && (
                              <button type="button" disabled={pending !== null} onClick={() => void run(ep, () => onRedeliver(ep, d), `re-${d.id}`)} className={cn(GHOST, "h-7 text-[12px]")}>
                                <Icon.refresh className={cn("size-3", pending === `re-${d.id}` && "animate-spin motion-reduce:animate-none")} />
                                {fr ? "Renvoyer" : "Resend"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <details className="group rounded-xl bg-surface-1">
        <summary className={cn("flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 text-[13px] font-medium [&::-webkit-details-marker]:hidden", FOCUS)}>
          <Icon.shield className="size-3.5 text-muted-foreground" />
          {fr ? "Vérifier la signature" : "Verify signatures"}
          <Icon.chevronDown className="ml-auto size-3.5 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <div className="grid gap-3 px-4 pb-4">
          <ol className="grid list-decimal gap-1.5 pl-5 text-[12.5px] leading-relaxed text-muted-foreground marker:font-mono marker:text-[11px]">
            <li>{fr ? <>Lis l&apos;en-tête <code className="font-mono text-foreground">{signatureHeader}</code> : <code className="font-mono text-foreground">t=…,v1=…</code>, l&apos;heure de signature et la signature.</> : <>Read the <code className="font-mono text-foreground">{signatureHeader}</code> header.</>}</li>
            <li>{fr ? "Calcule le HMAC-SHA256 de « t.corps » avec le secret, sur le corps tel que reçu, et compare en temps constant." : "Compute the HMAC-SHA256 of “t.body” with the secret and compare in constant time."}</li>
            <li>{fr ? "Refuse un envoi signé il y a plus de 5 minutes : ce peut être un rejeu." : "Reject a delivery signed more than 5 minutes ago."}</li>
          </ol>
          <div className="relative">
            <pre tabIndex={0} aria-label={fr ? "Exemple de vérification" : "Verification example"} className={cn("overflow-x-auto rounded-lg bg-surface-2 p-3.5 pr-28 font-mono text-[11.5px] leading-relaxed text-muted-foreground", FOCUS)}>
              {example}
            </pre>
            <CopyButton text={example} label={fr ? "Copier" : "Copy"} copiedLabel={fr ? "Copié" : "Copied"} className="absolute top-2 right-2 h-7 bg-surface-3" />
          </div>
        </div>
      </details>
      <LiveRegion message={message} />

      <Modal
        open={adding}
        onOpenChange={(o) => {
          setAdding(o);
          if (!o) setTouched(false);
        }}
        title={fr ? "Ajouter un point d'arrivée" : "Add an endpoint"}
        description={fr ? "L'adresse ne change plus une fois ajoutée : une autre adresse est un autre point d'arrivée, avec son propre secret." : "The address is fixed once added."}
        footer={
          <>
            <button type="button" className={SECONDARY} onClick={() => setAdding(false)}>
              {fr ? "Annuler" : "Cancel"}
            </button>
            <button type="button" className={PRIMARY} onClick={() => void add()} disabled={!chosen.length}>
              {fr ? "Ajouter" : "Add"}
            </button>
          </>
        }
      >
        <div className="grid gap-5">
          <Field id={`${id}-url`} label={fr ? "Adresse" : "Address"} hint={fr ? "Une adresse https:// joignable depuis internet." : "An https:// address reachable from the internet."} error={shownProblem}>
            <input
              id={`${id}-url`}
              type="url"
              inputMode="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={() => url && setTouched(true)}
              placeholder="https://exemple.com/webhooks"
              spellCheck={false}
              autoComplete="off"
              aria-invalid={shownProblem ? true : undefined}
              aria-describedby={shownProblem ? `${id}-url-error` : `${id}-url-hint`}
              className={cn(FIELD, "font-mono")}
            />
          </Field>
          <Field id={`${id}-desc`} label="Description" optional={fr ? "facultatif" : "optional"}>
            <input id={`${id}-desc`} value={description} maxLength={80} onChange={(e) => setDescription(e.target.value)} className={FIELD} />
          </Field>
          <fieldset className="grid gap-1.5">
            <legend className="mb-1.5 text-[13px] font-medium">{fr ? "Évènements envoyés" : "Events sent"}</legend>
            {events.map((ev) => (
              <label key={ev.id} className="flex cursor-pointer items-start gap-3 rounded-lg bg-surface-2/50 p-3 transition-colors hover:bg-surface-2">
                <Checkbox checked={chosen.includes(ev.id)} onCheckedChange={(v) => setChosen(v ? [...chosen, ev.id] : chosen.filter((x) => x !== ev.id))} className="mt-px" />
                <span className="grid gap-0.5">
                  <span className="text-[13px] font-medium">
                    {ev.label} <code className="ml-1 font-mono text-[10.5px] font-normal text-muted-foreground">{ev.id}</code>
                  </span>
                  {ev.description && <span className="text-[12px] leading-relaxed text-muted-foreground">{ev.description}</span>}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
      </Modal>

      <Modal
        open={secret !== null}
        onOpenChange={(o) => !o && setSecret(null)}
        title={fr ? "Copie le secret de signature" : "Copy the signing secret"}
        description={secret?.url}
        footer={
          <button type="button" className={PRIMARY} onClick={() => setSecret(null)}>
            {fr ? "C'est noté" : "I have stored it"}
          </button>
        }
      >
        {secret && (
          <div className="grid gap-3">
            <div className="flex items-center gap-2 rounded-lg bg-surface-2 p-2 pl-3">
              <code data-secret="" className="min-w-0 flex-1 font-mono text-[12.5px] break-all select-all">
                {secret.secret}
              </code>
              <CopyButton text={secret.secret} label={fr ? "Copier" : "Copy"} copiedLabel={fr ? "Copié" : "Copied"} />
            </div>
            <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted-foreground">
              <Icon.warning className="mt-0.5 size-3.5 shrink-0 text-primary" />
              {fr ? "Il ne sera plus affiché. Ton serveur s'en sert pour vérifier que chaque appel vient bien de nous." : "It will not be shown again. Your server uses it to check each call."}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        role="alertdialog"
        size="sm"
        title={fr ? "Supprimer ce point d'arrivée ?" : "Delete this endpoint?"}
        description={removing?.url}
        footer={
          <>
            <button type="button" className={SECONDARY} onClick={() => setRemoving(null)}>
              {fr ? "Annuler" : "Cancel"}
            </button>
            <button
              type="button"
              className={DANGER}
              onClick={() => {
                if (!removing) return;
                setList(list.filter((e) => e.id !== removing.id));
                setMessage(fr ? "Point d'arrivée supprimé" : "Endpoint deleted");
                setRemoving(null);
              }}
            >
              {fr ? "Supprimer" : "Delete"}
            </button>
          </>
        }
      >
        <p className="text-[13px] text-muted-foreground">{fr ? "Plus aucun évènement n'y sera envoyé, et son historique est effacé." : "No more events will be sent there, and its history is erased."}</p>
      </Modal>
    </section>
  );
}
