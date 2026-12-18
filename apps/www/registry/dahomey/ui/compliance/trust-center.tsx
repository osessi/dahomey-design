/*
 * A public trust centre: the frameworks an organisation holds, its security commitments, its
 * documents (public, on request, under NDA), its subprocessors and its updates. Access requests
 * and subscriptions are handed to your callbacks: the component sends nothing anywhere.
 * Sections after probo's compliance portal (github.com/getprobo/probo, MIT, © 2025 Probo Inc).
 */
"use client";

import { Dialog } from "@base-ui/react/dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dahomey/tabs";
import { filterSubprocessors, groupBySection, isEmail, safeHref, type DocumentAccess, type Subprocessor, type TrustCommitment, type TrustDocument, type TrustFramework, type TrustUpdate } from "@/components/dahomey/compliance/compliance-core";
import { FIELD, FOCUS, GHOST, Icon, LABEL, PRIMARY, ProgressRing, Rosette, SECONDARY, tone, type ComplianceIconName } from "@/components/dahomey/compliance/compliance-ui";

export type TrustCenterLabels = {
  badge: string;
  tabs: { overview: string; documents: string; subprocessors: string; updates: string };
  frameworks: string;
  frameworkStatus: Record<TrustFramework["status"], string>;
  commitments: string;
  recentUpdates: string;
  allUpdates: string;
  access: Record<DocumentAccess, string>;
  download: string;
  select: (title: string) => string;
  requestAccess: string;
  requestSelected: (n: number) => string;
  requestTitle: string;
  requestText: (n: number) => string;
  email: string;
  company: string;
  ndaNote: string;
  send: string;
  cancel: string;
  close: string;
  invalidEmail: string;
  requestSent: string;
  requestSentText: (email: string) => string;
  subscribe: string;
  subscribeTitle: string;
  subscribeText: string;
  subscribed: string;
  searchSubprocessors: string;
  columns: { name: string; purpose: string; location: string };
  noSubprocessor: string;
  updated: (date: string) => string;
  pages: (n: number) => string;
  website: string;
};

const FR: TrustCenterLabels = {
  badge: "Centre de confiance",
  tabs: { overview: "Aperçu", documents: "Documents", subprocessors: "Sous-traitants", updates: "Mises à jour" },
  frameworks: "Référentiels",
  frameworkStatus: { certified: "Certifié", "in-progress": "En cours", "self-assessed": "Auto-évalué" },
  commitments: "Engagements de sécurité",
  recentUpdates: "Dernières nouvelles",
  allUpdates: "Toutes les mises à jour",
  access: { public: "Public", request: "Sur demande", nda: "Sous NDA" },
  download: "Ouvrir",
  select: (t) => `Choisir « ${t} »`,
  requestAccess: "Demander l'accès",
  requestSelected: (n) => (n ? `Demander l'accès à ${n} document${n > 1 ? "s" : ""}` : "Choisis les documents à demander"),
  requestTitle: "Demander l'accès",
  requestText: (n) => `L'équipe sécurité reçoit ta demande pour ${n} document${n > 1 ? "s" : ""} et te répond par courriel.`,
  email: "Courriel professionnel",
  company: "Entreprise",
  ndaNote: "Certains documents demandent un accord de confidentialité : il te sera envoyé à signer.",
  send: "Envoyer la demande",
  cancel: "Annuler",
  close: "Fermer",
  invalidEmail: "Saisis un courriel valide.",
  requestSent: "Demande envoyée",
  requestSentText: (e) => `La réponse arrivera à ${e}.`,
  subscribe: "S'abonner",
  subscribeTitle: "Recevoir les mises à jour",
  subscribeText: "Un courriel à chaque nouvel incident, certificat ou sous-traitant. Désinscription en un clic.",
  subscribed: "Abonnement enregistré.",
  searchSubprocessors: "Chercher un sous-traitant",
  columns: { name: "Sous-traitant", purpose: "Finalité", location: "Lieu des données" },
  noSubprocessor: "Aucun sous-traitant ne correspond.",
  updated: (d) => `Mis à jour le ${d}`,
  pages: (n) => `${n} p.`,
  website: "Site",
};

const EN: TrustCenterLabels = {
  badge: "Trust center",
  tabs: { overview: "Overview", documents: "Documents", subprocessors: "Subprocessors", updates: "Updates" },
  frameworks: "Frameworks",
  frameworkStatus: { certified: "Certified", "in-progress": "In progress", "self-assessed": "Self-assessed" },
  commitments: "Security commitments",
  recentUpdates: "Latest news",
  allUpdates: "All updates",
  access: { public: "Public", request: "On request", nda: "Under NDA" },
  download: "Open",
  select: (t) => `Select “${t}”`,
  requestAccess: "Request access",
  requestSelected: (n) => (n ? `Request access to ${n} document${n > 1 ? "s" : ""}` : "Select the documents to request"),
  requestTitle: "Request access",
  requestText: (n) => `The security team receives your request for ${n} document${n > 1 ? "s" : ""} and answers by email.`,
  email: "Work email",
  company: "Company",
  ndaNote: "Some documents need a non-disclosure agreement: it will be sent to you to sign.",
  send: "Send request",
  cancel: "Cancel",
  close: "Close",
  invalidEmail: "Enter a valid email.",
  requestSent: "Request sent",
  requestSentText: (e) => `The answer will reach ${e}.`,
  subscribe: "Subscribe",
  subscribeTitle: "Get the updates",
  subscribeText: "One email for each new incident, certificate or subprocessor. Unsubscribe in one click.",
  subscribed: "Subscription saved.",
  searchSubprocessors: "Search a subprocessor",
  columns: { name: "Subprocessor", purpose: "Purpose", location: "Data location" },
  noSubprocessor: "No subprocessor matches.",
  updated: (d) => `Updated ${d}`,
  pages: (n) => `${n} p.`,
  website: "Website",
};

export type AccessRequest = { email: string; company: string; documents: string[] };

export type TrustCenterProps = {
  organization: { name: string; tagline?: string; website?: string; /** One or two letters for the mark, else the initial. */ mark?: string };
  frameworks?: TrustFramework[];
  commitments?: (TrustCommitment & { icon?: ComplianceIconName })[];
  documents?: TrustDocument[];
  subprocessors?: Subprocessor[];
  updates?: TrustUpdate[];
  /** Receives an access request; resolve when it is recorded, reject to show the form again. */
  onRequestAccess?: (request: AccessRequest) => void | Promise<void>;
  /** Receives a subscription address. Without it, the button is hidden. */
  onSubscribe?: (email: string) => void | Promise<void>;
  defaultTab?: "overview" | "documents" | "subprocessors" | "updates";
  locale?: "fr" | "en";
  labels?: Partial<TrustCenterLabels>;
  className?: string;
};

const formatDate = (iso: string, locale: "fr" | "en") => {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
};

/** A trust centre in tabs: overview, documents with access requests, subprocessors, updates. */
export function TrustCenter({ organization, frameworks = [], commitments = [], documents = [], subprocessors = [], updates = [], onRequestAccess, onSubscribe, defaultTab = "overview", locale = "fr", labels, className }: TrustCenterProps) {
  const t = { ...(locale === "en" ? EN : FR), ...labels };
  const [tab, setTab] = React.useState<string>(defaultTab);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [requestOpen, setRequestOpen] = React.useState(false);
  // A new key each time the dialog opens: its form starts afresh.
  const [requestKey, setRequestKey] = React.useState(0);
  const sorted = [...updates].sort((a, b) => b.date.localeCompare(a.date));
  const mark = (organization.mark ?? organization.name.trim().charAt(0)).slice(0, 2).toUpperCase();
  const website = safeHref(organization.website);
  const uid = React.useId();

  const openRequest = (ids?: string[]) => {
    if (ids) setSelected(new Set(ids));
    setRequestKey((k) => k + 1);
    setRequestOpen(true);
  };

  return (
    <div data-slot="trust-center" className={cn("@container grid grid-cols-[minmax(0,1fr)] gap-6 text-foreground", className)}>
      <header className="flex flex-col gap-4 rounded-xl bg-surface-1 p-5 @2xl:flex-row @2xl:items-center @2xl:p-6">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-[17px] font-semibold tracking-[-0.02em] text-primary-foreground">
            {mark}
          </span>
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-2 text-[19px] leading-tight font-semibold tracking-[-0.02em]">
              {organization.name}
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium tracking-normal" style={tone("var(--primary)")}>
                <Icon.shield className="size-3" />
                {t.badge}
              </span>
            </h2>
            {organization.tagline && <p className="mt-1 max-w-[60ch] text-[13.5px] leading-relaxed text-muted-foreground">{organization.tagline}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {website && (
            <a href={website} target="_blank" rel="noopener noreferrer" className={GHOST}>
              <Icon.globe className="size-3.5" />
              {t.website}
            </a>
          )}
          {onSubscribe && <Subscribe onSubscribe={onSubscribe} t={t} />}
          {onRequestAccess && documents.some((d) => d.access !== "public") && (
            <button type="button" className={PRIMARY} onClick={() => openRequest()}>
              <Icon.lock className="size-3.5" />
              {t.requestAccess}
            </button>
          )}
        </div>
      </header>

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="min-w-0 gap-5">
        <TabsList variant="line" className="max-w-full overflow-x-auto [scrollbar-width:none]">
          <TabsTrigger value="overview">{t.tabs.overview}</TabsTrigger>
          {documents.length > 0 && (
            <TabsTrigger value="documents">
              {t.tabs.documents}
              <Count n={documents.length} />
            </TabsTrigger>
          )}
          {subprocessors.length > 0 && (
            <TabsTrigger value="subprocessors">
              {t.tabs.subprocessors}
              <Count n={subprocessors.length} />
            </TabsTrigger>
          )}
          {updates.length > 0 && <TabsTrigger value="updates">{t.tabs.updates}</TabsTrigger>}
        </TabsList>

        <TabsContent value="overview" className="grid gap-8">
          {frameworks.length > 0 && (
            <section aria-labelledby={`${uid}-frameworks`} className="grid gap-3">
              <h3 id={`${uid}-frameworks`} className={LABEL}>
                {t.frameworks}
              </h3>
              <ul className="grid gap-2 @lg:grid-cols-2 @3xl:grid-cols-4">
                {frameworks.map((f) => (
                  <li key={f.id} className="grid content-between gap-6 rounded-xl bg-surface-1 p-4">
                    <p className="text-[15px] leading-tight font-semibold tracking-[-0.01em]">{f.name}</p>
                    <div className="grid gap-1">
                      <p className="flex items-center gap-1.5 text-[12.5px] font-medium">
                        {f.status === "certified" ? <Rosette size={15} /> : <ProgressRing ratio={f.status === "in-progress" ? 0.6 : 0.3} size={15} />}
                        {t.frameworkStatus[f.status]}
                      </p>
                      {f.detail && <p className="text-[12px] leading-snug text-muted-foreground">{f.detail}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {commitments.length > 0 && (
            <section aria-labelledby={`${uid}-commitments`} className="grid gap-3">
              <h3 id={`${uid}-commitments`} className={LABEL}>
                {t.commitments}
              </h3>
              <div className="grid gap-5 @2xl:grid-cols-2">
                {groupBySection(commitments.map((c) => ({ ...c, section: c.category }))).map((g) => (
                  <div key={g.section} className="grid content-start gap-1.5">
                    <p className="px-1 text-[13px] font-semibold">{g.section}</p>
                    <ul className="grid gap-1">
                      {g.items.map((c) => {
                        const I = Icon[c.icon ?? "shield"];
                        return (
                          <li key={c.id} className="flex gap-3 rounded-xl bg-surface-1 p-3.5">
                            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg" style={tone("var(--brand-3)")}>
                              <I className="size-3.5" />
                            </span>
                            <span className="grid gap-0.5">
                              <span className="text-[13.5px] font-medium">{c.title}</span>
                              <span className="text-[12.5px] leading-relaxed text-muted-foreground">{c.text}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sorted.length > 0 && (
            <section aria-labelledby={`${uid}-recent`} className="grid gap-3">
              <div className="flex items-center justify-between">
                <h3 id={`${uid}-recent`} className={LABEL}>
                  {t.recentUpdates}
                </h3>
                <button type="button" onClick={() => setTab("updates")} className={cn(GHOST, "h-7 text-[12px]")}>
                  {t.allUpdates}
                  <Icon.arrowRight className="size-3.5" />
                </button>
              </div>
              <UpdateList updates={sorted.slice(0, 3)} locale={locale} compact />
            </section>
          )}
        </TabsContent>

        <TabsContent value="documents" className="grid gap-5">
          {groupBySection(documents.map((d) => ({ ...d, section: d.category }))).map((g) => (
            <section key={g.section} aria-label={g.section} className="grid gap-1.5">
              <p className={cn(LABEL, "px-1")}>{g.section}</p>
              <ul className="grid gap-1">
                {g.items.map((d) => (
                  <DocumentRow
                    key={d.id}
                    doc={d}
                    locale={locale}
                    t={t}
                    selectable={Boolean(onRequestAccess)}
                    selected={selected.has(d.id)}
                    onSelect={(on) =>
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (on) next.add(d.id);
                        else next.delete(d.id);
                        return next;
                      })
                    }
                  />
                ))}
              </ul>
            </section>
          ))}
          {onRequestAccess && documents.some((d) => d.access !== "public") && (
            <div className="sticky bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3 pl-4">
              <p className="text-[13px] text-muted-foreground" aria-live="polite">
                {t.requestSelected(selected.size)}
              </p>
              <button type="button" className={PRIMARY} disabled={selected.size === 0} onClick={() => openRequest()}>
                {t.requestAccess}
              </button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="subprocessors">
          <Subprocessors list={subprocessors} t={t} />
        </TabsContent>

        <TabsContent value="updates">
          <UpdateList updates={sorted} locale={locale} />
        </TabsContent>
      </Tabs>

      {onRequestAccess && (
        <RequestDialog
          key={requestKey}
          open={requestOpen}
          onOpenChange={setRequestOpen}
          documents={documents.filter((d) => d.access !== "public")}
          selected={selected}
          setSelected={setSelected}
          onRequestAccess={onRequestAccess}
          t={t}
        />
      )}
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <span className="ml-1.5 font-mono text-[11px] font-normal text-muted-foreground">{n}</span>;
}

function DocumentRow({ doc, locale, t, selectable, selected, onSelect }: { doc: TrustDocument; locale: "fr" | "en"; t: TrustCenterLabels; selectable: boolean; selected: boolean; onSelect: (on: boolean) => void }) {
  const href = safeHref(doc.href);
  const locked = doc.access !== "public";
  return (
    <li className={cn("flex items-center gap-3 rounded-xl bg-surface-1 px-3.5 py-3 transition-colors duration-150 motion-reduce:transition-none", selected && "bg-[color-mix(in_oklab,var(--primary)_10%,var(--surface-1))]")}>
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted-foreground">
        {locked ? <Icon.lock className="size-3.5" /> : <Icon.file className="size-3.5" />}
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate text-[13.5px] font-medium">{doc.title}</span>
        <span className="text-[12px] text-muted-foreground">
          {t.updated(formatDate(doc.updated, locale))}
          {doc.pages ? ` · ${t.pages(doc.pages)}` : ""}
        </span>
      </span>
      <span className="hidden shrink-0 rounded-full px-2 py-0.5 text-[11.5px] font-medium @md:inline" style={tone(doc.access === "public" ? "var(--brand-3)" : doc.access === "nda" ? "var(--brand-2)" : "var(--muted-foreground)")}>
        {t.access[doc.access]}
      </span>
      {!locked && href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cn(SECONDARY, "h-7 px-2.5 text-[12px]")}>
          {t.download}
        </a>
      ) : locked && selectable ? (
        <label className={cn("relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-md", selected ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground hover:bg-surface-3")}>
          <input type="checkbox" checked={selected} onChange={(e) => onSelect(e.target.checked)} aria-label={t.select(doc.title)} className={cn(FOCUS, "absolute inset-0 cursor-pointer appearance-none rounded-md")} />
          {selected ? (
            <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          ) : (
            <span aria-hidden="true" className="pointer-events-none text-[15px] leading-none">+</span>
          )}
        </label>
      ) : null}
    </li>
  );
}

function Subprocessors({ list, t }: { list: Subprocessor[]; t: TrustCenterLabels }) {
  const [query, setQuery] = React.useState("");
  const visible = filterSubprocessors(list, query);
  return (
    <div className="grid gap-3">
      <label className="relative">
        <span className="sr-only">{t.searchSubprocessors}</span>
        <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchSubprocessors} className={cn(FIELD, "pl-8")} />
      </label>
      {visible.length === 0 ? (
        <p className="rounded-xl bg-surface-1 px-4 py-8 text-center text-[13px] text-muted-foreground">{t.noSubprocessor}</p>
      ) : (
        <ul className="grid gap-1">
          {visible.map((s) => (
            <li key={s.id} className="grid gap-1 rounded-xl bg-surface-1 px-4 py-3 @2xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_minmax(0,0.8fr)] @2xl:items-center @2xl:gap-4">
              <span className="text-[13.5px] font-medium">
                {s.name}
                {s.category && <span className="ml-2 text-[12px] font-normal text-muted-foreground">{s.category}</span>}
              </span>
              <span className="text-[13px] text-muted-foreground">
                <span className="sr-only">{t.columns.purpose} : </span>
                {s.purpose}
              </span>
              <span className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground @2xl:justify-end">
                <Icon.globe className="size-3.5" />
                <span className="sr-only">{t.columns.location} : </span>
                {s.location}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function UpdateList({ updates, locale, compact = false }: { updates: TrustUpdate[]; locale: "fr" | "en"; compact?: boolean }) {
  return (
    <ol className="grid">
      {updates.map((u, i) => (
        <li key={u.id} className="relative grid grid-cols-[14px_minmax(0,1fr)] gap-x-4 pb-5 last:pb-0">
          <span aria-hidden="true" className="relative flex justify-center">
            <span className="mt-1.5 size-2.5 rounded-full bg-primary ring-4 ring-background" />
            {i < updates.length - 1 && <span className="absolute top-5 bottom-[-6px] w-px bg-border" />}
          </span>
          <div className="grid gap-1">
            <p className="flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
              <time dateTime={u.date}>{formatDate(u.date, locale)}</time>
              {u.tag && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium">{u.tag}</span>}
            </p>
            <p className="text-[14px] font-medium">{u.title}</p>
            <p className={cn("max-w-[72ch] text-[13px] leading-relaxed text-muted-foreground", compact && "line-clamp-2")}>{u.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const POPUP =
  "fixed top-1/2 left-1/2 z-50 grid w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-5 text-popover-foreground shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none";
const BACKDROP = "fixed inset-0 z-50 bg-black/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none";

function RequestDialog({
  open,
  onOpenChange,
  documents,
  selected,
  setSelected,
  onRequestAccess,
  t,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documents: TrustDocument[];
  selected: Set<string>;
  setSelected: React.Dispatch<React.SetStateAction<Set<string>>>;
  onRequestAccess: (r: AccessRequest) => void | Promise<void>;
  t: TrustCenterLabels;
}) {
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [error, setError] = React.useState("");
  const [state, setState] = React.useState<"form" | "sending" | "sent">("form");
  const id = React.useId();
  const chosen = documents.filter((d) => selected.has(d.id));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError(t.invalidEmail);
    if (chosen.length === 0) return;
    setError("");
    setState("sending");
    try {
      await onRequestAccess({ email: email.trim(), company: company.trim(), documents: chosen.map((d) => d.id) });
      setState("sent");
      setSelected(new Set());
    } catch {
      setState("form");
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={BACKDROP} />
        <Dialog.Popup className={POPUP}>
          {state === "sent" ? (
            <div className="grid justify-items-center gap-3 py-4 text-center">
              <Rosette size={40} animate />
              <Dialog.Title className="text-[16px] font-semibold">{t.requestSent}</Dialog.Title>
              <Dialog.Description className="text-[13px] text-muted-foreground">{t.requestSentText(email.trim())}</Dialog.Description>
              <Dialog.Close className={cn(SECONDARY, "mt-2")}>{t.close}</Dialog.Close>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4" noValidate>
              <div className="grid gap-1">
                <Dialog.Title className="text-[16px] font-semibold tracking-[-0.01em]">{t.requestTitle}</Dialog.Title>
                <Dialog.Description className="text-[13px] leading-relaxed text-muted-foreground">{t.requestText(Math.max(chosen.length, 1))}</Dialog.Description>
              </div>
              <fieldset className="grid gap-1">
                <legend className={cn(LABEL, "mb-1.5")}>{t.tabs.documents}</legend>
                {documents.map((d) => (
                  <label key={d.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] hover:bg-surface-2">
                    <input
                      type="checkbox"
                      checked={selected.has(d.id)}
                      onChange={(e) =>
                        setSelected((prev) => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(d.id);
                          else next.delete(d.id);
                          return next;
                        })
                      }
                      className="size-4 accent-[var(--primary)]"
                    />
                    <span className="min-w-0 flex-1 truncate">{d.title}</span>
                    {d.access === "nda" && <span className="text-[11.5px] text-muted-foreground">{t.access.nda}</span>}
                  </label>
                ))}
              </fieldset>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-[12.5px] font-medium">{t.email}</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-err` : undefined}
                    className={FIELD}
                    required
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[12.5px] font-medium">{t.company}</span>
                  <input type="text" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} className={FIELD} />
                </label>
              </div>
              {error && (
                <p id={`${id}-err`} role="alert" className="-mt-2 text-[12.5px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
                  {error}
                </p>
              )}
              {chosen.some((d) => d.access === "nda") && <p className="rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-muted-foreground">{t.ndaNote}</p>}
              <div className="flex justify-end gap-2">
                <Dialog.Close className={GHOST}>{t.cancel}</Dialog.Close>
                <button type="submit" className={PRIMARY} disabled={chosen.length === 0 || state === "sending"}>
                  {t.send}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Subscribe({ onSubscribe, t }: { onSubscribe: (email: string) => void | Promise<void>; t: TrustCenterLabels }) {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const id = React.useId();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError(t.invalidEmail);
    setError("");
    try {
      await onSubscribe(email.trim());
      setDone(true);
    } catch {
      /* the form stays open: the caller shows its own error */
    }
  };
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setDone(false);
      }}
    >
      <Dialog.Trigger className={SECONDARY}>
        <Icon.bell className="size-3.5" />
        {t.subscribe}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={BACKDROP} />
        <Dialog.Popup className={POPUP}>
          <div className="grid gap-1">
            <Dialog.Title className="text-[16px] font-semibold tracking-[-0.01em]">{t.subscribeTitle}</Dialog.Title>
            <Dialog.Description className="text-[13px] leading-relaxed text-muted-foreground">{t.subscribeText}</Dialog.Description>
          </div>
          {done ? (
            <div className="flex items-center justify-between gap-3">
              <p role="status" className="flex items-center gap-2 text-[13px] font-medium">
                <Rosette size={16} animate />
                {t.subscribed}
              </p>
              <Dialog.Close className={SECONDARY}>{t.close}</Dialog.Close>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-3">
              <label className="grid gap-1.5">
                <span className="text-[12.5px] font-medium">{t.email}</span>
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} className={FIELD} />
              </label>
              {error && (
                <p id={`${id}-err`} role="alert" className="-mt-1 text-[12.5px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Dialog.Close className={GHOST}>{t.cancel}</Dialog.Close>
                <button type="submit" className={PRIMARY}>
                  {t.subscribe}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
