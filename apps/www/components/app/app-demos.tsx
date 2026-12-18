"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { dayTitle } from "@/registry/dahomey/ui/app/app-core";
import { Switch } from "@/registry/dahomey/ui/switch";
import { ApiKeys } from "@/registry/dahomey/ui/app/api-keys";
import { AppShell, ShellUser, ShellWorkspace, useAppShell } from "@/registry/dahomey/ui/app/app-shell";
import { DANGER, FIELD, GHOST, Icon, PRIMARY, SECONDARY, useNow } from "@/registry/dahomey/ui/app/app-ui";
import { AuditLog } from "@/registry/dahomey/ui/app/audit-log";
import { FeatureGate } from "@/registry/dahomey/ui/app/feature-gate";
import { NavRail, NavRailItem, NavRailSection } from "@/registry/dahomey/ui/app/nav-rail";
import { type AppNotification, NotificationCenter } from "@/registry/dahomey/ui/app/notification-center";
import { NotificationPreferences } from "@/registry/dahomey/ui/app/notification-preferences";
import { OnboardingFlow } from "@/registry/dahomey/ui/app/onboarding-steps";
import { OtpInput } from "@/registry/dahomey/ui/app/otp-input";
import { SettingsLayout, SettingsPanel, SettingsRow, SettingsSection } from "@/registry/dahomey/ui/app/settings-layout";
import { SetupChecklist, type SetupItem } from "@/registry/dahomey/ui/app/setup-checklist";
import { SuccessBurst } from "@/registry/dahomey/ui/app/success-burst";
import { TeamMembers } from "@/registry/dahomey/ui/app/team-members";
import { UnsavedChangesBar, UnsavedChangesSpacer } from "@/registry/dahomey/ui/app/unsaved-changes-bar";
import { Webhooks, type WebhookDelivery } from "@/registry/dahomey/ui/app/webhooks";
import { CHANNELS, DEFAULT_PREFS, EVENTS, INCOMING, ROLES, SCOPES, WEBHOOK_EVENTS, sampleAudit, sampleEndpoints, sampleKeys, sampleMembers, sampleNotifications } from "./sample";

export type DemoSize = "full" | "card";

const PANEL = "rounded-xl bg-surface-1 p-4 sm:p-5";

const noop = () => () => {};
/** False on the server and during hydration: the demos' times are read in the visitor's clock and zone. */
const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

/** Room the demo takes while it waits for the browser, so the page does not jump. */
const HEIGHT: Record<string, number> = { "app-shell": 640, "nav-rail": 380, "unsaved-changes-bar": 450, "feature-gate": 340, "settings-layout": 380, "notification-preferences": 640, "team-members": 380, "api-keys": 300, webhooks: 360, "audit-log": 900, "notification-center": 56, "setup-checklist": 470, "onboarding-steps": 330, "otp-input": 300, "success-burst": 320 };

/** A live demo of one application item. */
export function AppDemo({ slug, size = "full" }: { slug: string; size?: DemoSize }) {
  const mounted = useMounted();
  if (!mounted) return <div aria-hidden="true" className="rounded-xl bg-surface-1" style={{ height: slug === "app-shell" && size === "card" ? 520 : (HEIGHT[slug] ?? 320) }} />;
  return <Demo slug={slug} size={size} />;
}

function Demo({ slug, size }: { slug: string; size: DemoSize }) {
  switch (slug) {
    case "app-shell":
      return <ShellDemo height={size === "card" ? 520 : 640} />;
    case "nav-rail":
      return <RailDemo />;
    case "unsaved-changes-bar":
      return <UnsavedDemo />;
    case "feature-gate":
      return <GateDemo />;
    case "settings-layout":
      return <SettingsDemo />;
    case "notification-preferences":
      return <NotificationPreferences channels={CHANNELS} events={EVENTS} defaultValue={DEFAULT_PREFS} />;
    case "team-members":
      return <TeamMembers roles={ROLES} defaultMembers={sampleMembers()} currentUserId="u-afi" seats={8} />;
    case "api-keys":
      return <ApiKeys scopes={SCOPES} defaultKeys={sampleKeys()} />;
    case "webhooks":
      return <WebhooksDemo />;
    case "audit-log":
      return <AuditLog entries={sampleAudit()} pageSize={12} />;
    case "notification-center":
      return <BellDemo />;
    case "setup-checklist":
      return <ChecklistDemo />;
    case "onboarding-steps":
      return <OnboardingDemo />;
    case "otp-input":
      return <OtpDemo />;
    case "success-burst":
      return <BurstDemo />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ shell */

/** Demo links stay in the frame: the shell's pages change without leaving this page. */
const GoContext = React.createContext<(page: string) => void>(() => {});
function DemoLink({ href, onClick, children, ...rest }: { href: string; onClick?: React.MouseEventHandler<HTMLAnchorElement>; children?: React.ReactNode } & Record<string, unknown>) {
  const go = React.useContext(GoContext);
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        go(href.replace(/^#/, ""));
      }}
    >
      {children}
    </a>
  );
}

const PAGES: { id: string; label: string; icon: React.ReactNode; badge?: number; section: "work" | "admin"; soon?: boolean }[] = [
  { id: "accueil", label: "Accueil", icon: <Icon.home />, section: "work" },
  { id: "messages", label: "Messages", icon: <Icon.inbox />, badge: 3, section: "work" },
  { id: "projets", label: "Projets", icon: <Icon.folder />, section: "work" },
  { id: "agenda", label: "Agenda", icon: <Icon.calendar />, section: "work" },
  { id: "rapports", label: "Rapports", icon: <Icon.chart />, section: "work", soon: true },
  { id: "equipe", label: "Équipe", icon: <Icon.users />, section: "admin" },
  { id: "reglages", label: "Réglages", icon: <Icon.settings />, section: "admin" },
];

function ShellDemo({ height }: { height: number }) {
  const [page, setPage] = React.useState("accueil");
  const [space, setSpace] = React.useState("ganvie");
  const [notifications, setNotifications] = React.useState<AppNotification[]>(() => sampleNotifications());
  const current = PAGES.find((p) => p.id === page)!;
  const rail = (
    <NavRail linkAs={DemoLink} label="Navigation de l'espace">
      {(["work", "admin"] as const).map((s) => (
        <NavRailSection key={s} title={s === "work" ? "Travail" : "Administration"}>
          {PAGES.filter((p) => p.section === s).map((p) => (
            <NavRailItem key={p.id} href={`#${p.id}`} label={p.label} icon={p.icon} badge={p.badge} soon={p.soon} active={p.id === page} />
          ))}
        </NavRailSection>
      ))}
    </NavRail>
  );
  return (
    <GoContext.Provider value={setPage}>
      <div className="overflow-hidden rounded-xl" style={{ height }}>
        <AppShell
          className="h-full"
          contained
          mobileBelow={560}
          labels={{ expand: "Déplier la barre de l'espace", collapse: "Replier la barre de l'espace", open: "Afficher la navigation de l'espace", close: "Masquer la navigation de l'espace", navigation: "Navigation de l'espace" }}
          pathname={page}
          brand={
            <ShellWorkspace
              value={space}
              onValueChange={setSpace}
              workspaces={[
                { id: "ganvie", name: "Atelier Ganvié", detail: "Offre Pro · 5 membres" },
                { id: "tokpa", name: "Boutique Tokpa", detail: "Offre Essentiel · 2 membres", mark: "T" },
              ]}
            />
          }
          search={<SearchTrigger />}
          navigation={rail}
          footer={
            <ShellUser
              name="Afi Mensah"
              email="afi@atelier-ganvie.bj"
              items={[
                { id: "profil", label: "Mon profil", icon: <Icon.user />, onSelect: () => setPage("reglages") },
                { id: "notif", label: "Notifications", icon: <Icon.bell />, onSelect: () => setPage("reglages") },
                { id: "out", label: "Se déconnecter", icon: <Icon.logout />, danger: true, separatorBefore: true },
              ]}
            />
          }
          topbar={
            <>
              <nav aria-label="Fil d'Ariane de l'espace" className="flex min-w-0 items-center gap-1.5 text-[13px]">
                <span className="hidden text-muted-foreground sm:inline">Atelier Ganvié</span>
                <Icon.chevronRight className="hidden size-3 text-muted-foreground sm:block" />
                <span aria-current="page" className="truncate font-medium">
                  {current.label}
                </span>
              </nav>
              <span className="flex-1" />
              <NotificationCenter notifications={notifications} onNotificationsChange={setNotifications} />
            </>
          }
        >
          <ShellPage page={page} onGo={setPage} />
        </AppShell>
      </div>
    </GoContext.Provider>
  );
}

function SearchTrigger() {
  const { collapsed } = useAppShell();
  return (
    <button type="button" aria-label={collapsed ? "Chercher" : undefined} className={cn("flex h-8 w-full cursor-pointer items-center gap-2 rounded-md bg-surface-2 px-2.5 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground", collapsed && "w-8 justify-center px-0")}>
      <Icon.search className="size-3.5" />
      {!collapsed && (
        <>
          <span className="flex-1 text-left">Chercher</span>
          <kbd className="rounded-[4px] bg-surface-3 px-1 font-mono text-[10.5px]">⌘K</kbd>
        </>
      )}
    </button>
  );
}

function ShellPage({ page, onGo }: { page: string; onGo: (p: string) => void }) {
  const now = useNow(60_000);
  if (page === "reglages")
    return (
      <div className="p-4 md:p-6">
        <SettingsDemo compact />
      </div>
    );
  if (page === "equipe")
    return (
      <div className="p-4 md:p-6">
        <TeamMembers roles={ROLES} defaultMembers={sampleMembers()} currentUserId="u-afi" seats={8} />
      </div>
    );
  if (page !== "accueil")
    return (
      <div className="grid h-full place-items-center p-6 text-center">
        <div className="grid max-w-[34ch] gap-2">
          <p className="text-[15px] font-semibold">{PAGES.find((p) => p.id === page)?.label}</p>
          <p className="text-[13px] text-muted-foreground">Une page de l&apos;espace. Replie le menu avec ⌘B, ouvre la cloche, change d&apos;espace en haut à gauche.</p>
          <button type="button" className={cn(GHOST, "justify-self-center")} onClick={() => onGo("accueil")}>
            <Icon.arrowLeft className="size-3.5" />
            Retour à l&apos;accueil
          </button>
        </div>
      </div>
    );
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4 md:p-6">
      <div>
        <h1 className="text-[20px] font-semibold tracking-[-0.02em]">Bonjour Afi</h1>
        <p className="text-[13px] text-muted-foreground first-letter:uppercase">{dayTitle(now)}, trois messages t&apos;attendent.</p>
      </div>
      <ChecklistDemo compact />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(136px,1fr))] gap-3">
        {[
          ["Factures à encaisser", "4", "2 840 000 FCFA"],
          ["Projets en cours", "7", "2 livrés cette semaine"],
          ["Rendez-vous", "3", "Prochain à 14 h 30"],
        ].map(([label, n, hint]) => (
          <div key={label} className="rounded-xl bg-surface-1 p-4">
            <p className="text-[12.5px] text-muted-foreground">{label}</p>
            <p className="mt-1 font-mono text-[24px] font-semibold tracking-[-0.02em] tabular-nums">{n}</p>
            <p className="text-[12px] text-muted-foreground">{hint}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- rail */

function RailDemo() {
  const [page, setPage] = React.useState("accueil");
  const [collapsed, setCollapsed] = React.useState(false);
  return (
    <GoContext.Provider value={setPage}>
      <div className="grid gap-3">
        <label className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
          <Switch checked={collapsed} onCheckedChange={setCollapsed} />
          Rail replié
        </label>
        <div className={cn("rounded-xl bg-surface-1 p-3 transition-[width] duration-200 motion-reduce:transition-none", collapsed ? "w-[60px] px-2" : "w-[260px]")}>
          <NavRail linkAs={DemoLink} collapsed={collapsed}>
            <NavRailSection title="Travail">
              {PAGES.filter((p) => p.section === "work").map((p) => (
                <NavRailItem key={p.id} href={`#${p.id}`} label={p.label} icon={p.icon} badge={p.badge} soon={p.soon} active={p.id === page} />
              ))}
            </NavRailSection>
            <NavRailSection title="Administration">
              {PAGES.filter((p) => p.section === "admin").map((p) => (
                <NavRailItem key={p.id} href={`#${p.id}`} label={p.label} icon={p.icon} active={p.id === page} />
              ))}
            </NavRailSection>
          </NavRail>
        </div>
      </div>
    </GoContext.Provider>
  );
}

/* ---------------------------------------------------------------- unsaved */

const PROFILE = { name: "Atelier Ganvié", email: "contact@atelier-ganvie.bj", phone: "+229 01 97 00 00 00", city: "Cotonou" };

function UnsavedDemo() {
  const [saved, setSaved] = React.useState(PROFILE);
  const [draft, setDraft] = React.useState(PROFILE);
  const [nudge, setNudge] = React.useState(0);
  const changed = (Object.keys(PROFILE) as (keyof typeof PROFILE)[]).filter((k) => draft[k] !== saved[k]);
  const dirty = changed.length > 0;
  const fields: [keyof typeof PROFILE, string][] = [
    ["name", "Nom de l'entreprise"],
    ["email", "E-mail de contact"],
    ["phone", "Téléphone"],
    ["city", "Ville"],
  ];
  return (
    <div className="relative grid max-h-[420px] overflow-y-auto rounded-xl bg-surface-1 [scrollbar-width:thin]">
      <form className="grid gap-4 p-5" onSubmit={(e) => e.preventDefault()}>
        <p className="text-[13px] text-muted-foreground">Modifie un champ : la barre monte. ⌘/Ctrl + S enregistre.</p>
        {fields.map(([key, label]) => (
          <label key={key} className="grid gap-1.5 text-[13px] font-medium">
            {label}
            <input value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} className={FIELD} />
          </label>
        ))}
        <button type="button" className={cn(GHOST, "justify-self-start")} onClick={() => (dirty ? setNudge((n) => n + 1) : undefined)}>
          Quitter la page
        </button>
        <UnsavedChangesSpacer dirty={dirty} height={56} />
      </form>
      <UnsavedChangesBar
        position="sticky"
        warnOnLeave={false}
        dirty={dirty}
        count={changed.length}
        attention={nudge}
        onDiscard={() => setDraft(saved)}
        onSave={() => new Promise<void>((resolve) => setTimeout(() => (setSaved(draft), resolve()), 700))}
      />
    </div>
  );
}

/* ------------------------------------------------------------------- gate */

function GateDemo() {
  const [pro, setPro] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const check = React.useCallback(() => new Promise<boolean>((resolve) => setTimeout(() => resolve(pro), 600)), [pro]);
  return (
    <div className="grid gap-3">
      <label className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
        <Switch checked={pro} onCheckedChange={(v) => (setPro(v), setAttempt((a) => a + 1))} />
        L&apos;espace a l&apos;offre Pro
      </label>
      <FeatureGate
        key={attempt}
        check={check}
        title="Rapports avancés"
        message="Croise tes ventes par canal et par période, et exporte-les."
        plan={{ name: "Pro", price: "19 000 FCFA par mois", benefits: ["Rapports sans limite de période", "Export CSV et PDF", "Comparaison d'une année sur l'autre"] }}
        onUpgrade={() => setPro(true)}
        minHeight={300}
      >
        <ReportPreview />
      </FeatureGate>
    </div>
  );
}

function ReportPreview() {
  const rows = [
    ["Boutique", 48, "1 920 000"],
    ["Site", 31, "1 240 000"],
    ["WhatsApp", 15, "600 000"],
    ["Salons", 6, "240 000"],
  ] as const;
  return (
    <div className="grid gap-4 rounded-xl bg-surface-1 p-5">
      <div className="flex items-baseline justify-between">
        <p className="text-[14px] font-semibold">Ventes par canal, novembre</p>
        <p className="font-mono text-[12px] text-muted-foreground">4 000 000 FCFA</p>
      </div>
      <ul className="grid gap-2.5">
        {rows.map(([label, pct, amount]) => (
          <li key={label} className="grid grid-cols-[90px_minmax(0,1fr)_88px] items-center gap-3 text-[12.5px]">
            <span>{label}</span>
            <span className="h-2 rounded-full bg-surface-3">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${pct * 2}%` }} />
            </span>
            <span className="text-right font-mono text-muted-foreground tabular-nums">{amount}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------- settings */

function SettingsDemo({ compact = false }: { compact?: boolean }) {
  const [twoFactor, setTwoFactor] = React.useState(true);
  const [week, setWeek] = React.useState("lundi");
  const [confirm, setConfirm] = React.useState("");
  return (
    <SettingsLayout
      title={!compact && <p className="text-[15px] font-semibold tracking-[-0.01em]">Réglages</p>}
      stackBelow={compact ? 900 : 600}
      sections={[
        { id: "profil", label: "Profil", icon: <Icon.user />, group: "Compte" },
        { id: "preferences", label: "Préférences", icon: <Icon.globe />, group: "Compte" },
        { id: "securite", label: "Sécurité", icon: <Icon.shield />, group: "Compte" },
        { id: "notifications", label: "Notifications", icon: <Icon.bell />, group: "Espace" },
        { id: "sensible", label: "Zone sensible", icon: <Icon.warning />, group: "Espace" },
      ]}
    >
      <SettingsPanel id="profil">
        <SettingsSection title="Profil" description="Ce que ton équipe voit de toi." footer={<button className={PRIMARY}>Enregistrer</button>}>
          <SettingsRow label="Nom affiché" htmlFor="dh-set-name">
            <input id="dh-set-name" defaultValue="Afi Mensah" className={cn(FIELD, "sm:w-60")} />
          </SettingsRow>
          <SettingsRow label="E-mail" description="Pour te connecter et recevoir les alertes." htmlFor="dh-set-mail">
            <input id="dh-set-mail" type="email" defaultValue="afi@atelier-ganvie.bj" className={cn(FIELD, "sm:w-60")} />
          </SettingsRow>
        </SettingsSection>
      </SettingsPanel>
      <SettingsPanel id="preferences">
        <SettingsSection title="Langue et région">
          <SettingsRow label="Langue" htmlFor="dh-set-lang">
            <select id="dh-set-lang" className={cn(FIELD, "sm:w-48")} defaultValue="fr">
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="fon">Fɔngbè</option>
            </select>
          </SettingsRow>
          <SettingsRow label="Fuseau horaire" description="Les heures des rendez-vous et des rappels." htmlFor="dh-set-tz">
            <select id="dh-set-tz" className={cn(FIELD, "sm:w-48")} defaultValue="Africa/Porto-Novo">
              <option value="Africa/Porto-Novo">Porto-Novo (UTC+1)</option>
              <option value="Africa/Abidjan">Abidjan (UTC+0)</option>
              <option value="Europe/Paris">Paris (UTC+1)</option>
            </select>
          </SettingsRow>
          <SettingsRow label="Début de semaine">
            <div role="radiogroup" aria-label="Début de semaine" className="flex gap-1 rounded-lg bg-surface-2 p-0.5">
              {["lundi", "dimanche"].map((d) => (
                <button key={d} type="button" role="radio" aria-checked={week === d} onClick={() => setWeek(d)} className={cn("h-7 cursor-pointer rounded-md px-3 text-[12px] font-medium capitalize", week === d ? "bg-surface-3 text-foreground" : "text-muted-foreground")}>
                  {d}
                </button>
              ))}
            </div>
          </SettingsRow>
        </SettingsSection>
      </SettingsPanel>
      <SettingsPanel id="securite">
        <SettingsSection title="Connexion">
          <SettingsRow label="Double vérification" description="Un code à usage unique à chaque nouvelle connexion." htmlFor="dh-set-2fa">
            <Switch id="dh-set-2fa" checked={twoFactor} onCheckedChange={setTwoFactor} />
          </SettingsRow>
          <SettingsRow label="Sessions ouvertes" description="Cotonou (cet appareil) et Parakou, Chrome sur Windows.">
            <button className={SECONDARY}>Fermer les autres</button>
          </SettingsRow>
        </SettingsSection>
      </SettingsPanel>
      <SettingsPanel id="notifications">
        <NotificationPreferences channels={CHANNELS} events={EVENTS} defaultValue={DEFAULT_PREFS} showDigest={!compact} />
      </SettingsPanel>
      <SettingsPanel id="sensible">
        <SettingsSection tone="danger" title="Supprimer l'espace" description="Les projets, les contacts et les factures de l'espace sont effacés sous 30 jours. Ce n'est pas réversible.">
          <SettingsRow label="Tape le nom de l'espace pour confirmer" htmlFor="dh-set-del">
            <input id="dh-set-del" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Atelier Ganvié" className={cn(FIELD, "sm:w-48")} />
            <button className={DANGER} disabled={confirm !== "Atelier Ganvié"}>
              Supprimer
            </button>
          </SettingsRow>
        </SettingsSection>
      </SettingsPanel>
    </SettingsLayout>
  );
}

/* ---------------------------------------------------------------- webhooks */

function WebhooksDemo() {
  // The answer comes from the browser's own timing of a simulated call, so the duration shown is measured.
  const simulate = (event: string, ok: boolean) => async (): Promise<WebhookDelivery> => {
    const start = performance.now();
    await new Promise((r) => setTimeout(r, 260 + Math.random() * 260));
    return { id: `d-${Date.now()}`, event, ok, status: ok ? 200 : 503, at: Date.now(), durationMs: Math.round(performance.now() - start), attempt: 1 };
  };
  return (
    <Webhooks
      events={WEBHOOK_EVENTS}
      defaultEndpoints={sampleEndpoints()}
      onTest={() => simulate("ping", true)()}
      onRedeliver={(_, d) => simulate(d.event, true)().then((x) => ({ ...x, attempt: (d.attempt ?? 1) + 1 }))}
    />
  );
}

/* ------------------------------------------------------------ notifications */

function BellDemo() {
  const [list, setList] = React.useState<AppNotification[]>(() => sampleNotifications());
  const [n, setN] = React.useState(0);
  return (
    <div className="grid gap-3">
      <div className="flex h-14 items-center gap-2 rounded-xl bg-surface-1 px-4">
        <span className="text-[13px] font-medium">Atelier Ganvié</span>
        <span className="flex-1" />
        <button
          type="button"
          className={SECONDARY}
          onClick={() => {
            const next = INCOMING[n % INCOMING.length];
            setList((l) => [{ ...next, id: `new-${Date.now()}`, at: Date.now() }, ...l]);
            setN((x) => x + 1);
          }}
        >
          <Icon.plus className="size-3.5" />
          Simuler une notification
        </button>
        <NotificationCenter notifications={list} onNotificationsChange={setList} viewAllHref="#notifications" />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- checklist */

const STEPS: { id: string; label: string; description: string; optional?: boolean; action: string }[] = [
  { id: "profil", label: "Compléter ton profil", description: "Ton nom et ta photo, pour que l'équipe te reconnaisse.", action: "Compléter" },
  { id: "equipe", label: "Inviter ton équipe", description: "Deux collègues suffisent pour commencer.", action: "Inviter" },
  { id: "domaine", label: "Relier ton domaine", description: "Les e-mails partent de @atelier-ganvie.bj.", action: "Relier" },
  { id: "paiement", label: "Accepter les paiements", description: "Mobile Money et cartes, sur chaque facture.", action: "Activer" },
  { id: "app", label: "Installer l'app mobile", description: "Facultatif : les notifications sur ton téléphone.", optional: true, action: "Installer" },
];

function ChecklistDemo({ compact = false }: { compact?: boolean }) {
  const [done, setDone] = React.useState(1);
  const [hidden, setHidden] = React.useState(false);
  if (hidden)
    return (
      <button type="button" className={cn(GHOST, "justify-self-start")} onClick={() => (setHidden(false), setDone(1))}>
        <Icon.refresh className="size-3.5" />
        Recommencer la démo
      </button>
    );
  const items: SetupItem[] = STEPS.map((s, i) => ({
    id: s.id,
    label: s.label,
    description: s.description,
    status: i < done ? "done" : s.optional ? "optional" : i === done ? "current" : "pending",
    action: (
      <button type="button" className={PRIMARY} onClick={() => setDone((d) => d + 1)}>
        {s.action}
      </button>
    ),
  }));
  return (
    <SetupChecklist
      compact={compact}
      collapsible={!compact}
      title="Bien démarrer"
      description="Quatre étapes pour que ton espace soit prêt."
      items={items}
      onDismiss={() => setHidden(true)}
      action={
        compact ? (
          <button type="button" className={PRIMARY} onClick={() => setDone((d) => Math.min(4, d + 1))}>
            {STEPS[Math.min(done, 3)].action}
          </button>
        ) : undefined
      }
    />
  );
}

/* -------------------------------------------------------------- onboarding */

function OnboardingDemo() {
  const [name, setName] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [run, setRun] = React.useState(0);
  const [kind, setKind] = React.useState("services");
  if (done)
    return (
      <div className="grid place-items-center rounded-xl bg-surface-1 px-6 py-10">
        <SuccessBurst
          title={`${name || "Ton espace"} est prêt`}
          description="Ton équipe a reçu son invitation. Tu peux reprendre la visite à tout moment depuis les réglages."
          action={
            <button type="button" className={SECONDARY} onClick={() => (setDone(false), setName(""), setRun((r) => r + 1))}>
              <Icon.refresh className="size-3.5" />
              Recommencer
            </button>
          }
        />
      </div>
    );
  return (
    <div className={PANEL}>
      <OnboardingFlow
        key={run}
        onFinish={() => setDone(true)}
        steps={[
          {
            id: "espace",
            label: "Espace",
            title: "Nomme ton espace",
            description: "Le nom que verront tes clients sur les devis et les factures.",
            canContinue: name.trim().length > 1,
            content: (
              <label className="grid max-w-sm gap-1.5 text-[13px] font-medium">
                Nom de l&apos;entreprise
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Atelier Ganvié" className={FIELD} />
              </label>
            ),
          },
          {
            id: "activite",
            label: "Activité",
            title: "Que fais-tu ?",
            description: "On prépare les modèles qui vont avec.",
            content: (
              <div role="radiogroup" aria-label="Activité" className="grid gap-2 sm:grid-cols-3">
                {[
                  ["services", "Services", "Devis, rendez-vous, factures"],
                  ["commerce", "Commerce", "Catalogue, stock, caisse"],
                  ["formation", "Formation", "Sessions, inscrits, émargement"],
                ].map(([id, label, hint]) => (
                  <button key={id} type="button" role="radio" aria-checked={kind === id} onClick={() => setKind(id)} className={cn("grid cursor-pointer gap-0.5 rounded-lg p-3 text-left transition-colors", kind === id ? "bg-surface-3" : "bg-surface-2/60 hover:bg-surface-2")}>
                    <span className="text-[13px] font-medium">{label}</span>
                    <span className="text-[12px] text-muted-foreground">{hint}</span>
                  </button>
                ))}
              </div>
            ),
          },
          {
            id: "equipe",
            label: "Équipe",
            optional: true,
            title: "Invite ton équipe",
            description: "Facultatif : tu pourras le faire plus tard depuis les réglages.",
            content: (
              <label className="grid max-w-md gap-1.5 text-[13px] font-medium">
                Adresses e-mail
                <textarea rows={2} placeholder="kossi@exemple.bj, fifame@exemple.bj" className={cn(FIELD, "h-auto py-2")} />
              </label>
            ),
          },
          {
            id: "fin",
            label: "Fin",
            title: "Tout est prêt",
            description: "Vérifie, puis ouvre ton espace.",
            content: (
              <dl className="grid max-w-sm grid-cols-[120px_1fr] gap-y-1.5 rounded-lg bg-surface-2/60 p-4 text-[13px]">
                <dt className="text-muted-foreground">Espace</dt>
                <dd className="font-medium">{name || "—"}</dd>
                <dt className="text-muted-foreground">Activité</dt>
                <dd className="font-medium capitalize">{kind}</dd>
              </dl>
            ),
          },
        ]}
      />
    </div>
  );
}

/* --------------------------------------------------------------------- otp */

const DEMO_CODE = "482615";

function OtpDemo() {
  const [code, setCode] = React.useState("");
  const [state, setState] = React.useState<"idle" | "checking" | "refused" | "ok">("idle");
  const [left, setLeft] = React.useState(30);
  React.useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  if (state === "ok")
    return (
      <div className="grid place-items-center rounded-xl bg-surface-1 px-6 py-10">
        <SuccessBurst title="Numéro vérifié" description="Tu recevras les alertes de sécurité par SMS." confetti={false} size={56} action={<button type="button" className={SECONDARY} onClick={() => (setCode(""), setState("idle"))}>Recommencer</button>} />
      </div>
    );
  return (
    <div className="grid justify-items-center gap-4 rounded-xl bg-surface-1 px-6 py-8 text-center">
      <div className="grid gap-1">
        <p className="text-[15px] font-semibold">Entre le code reçu par SMS</p>
        <p className="text-[13px] text-muted-foreground">
          Envoyé au +229 01 97 •• •• 00. Code de démonstration : <code className="font-mono text-foreground">{DEMO_CODE}</code>
        </p>
      </div>
      <OtpInput
        label="Code reçu par SMS"
        value={code}
        invalid={state === "refused"}
        describedBy="dh-otp-hint"
        onValueChange={(v) => (setCode(v), state === "refused" && setState("idle"))}
        onComplete={(v) => {
          setState("checking");
          setTimeout(() => setState(v === DEMO_CODE ? "ok" : "refused"), 450);
        }}
      />
      <p id="dh-otp-hint" role={state === "refused" ? "alert" : undefined} className={cn("text-[12.5px]", state === "refused" ? "text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]" : "text-muted-foreground")}>
        {state === "refused" ? "Ce code ne correspond pas. Vérifie le SMS et réessaie." : state === "checking" ? "Vérification…" : "Six chiffres. Tu peux aussi coller le code."}
      </p>
      <button type="button" disabled={left > 0} onClick={() => setLeft(30)} className={GHOST}>
        {left > 0 ? `Renvoyer le code dans ${left} s` : "Renvoyer le code"}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------- burst */

function BurstDemo() {
  const [key, setKey] = React.useState(0);
  return (
    <div className="grid place-items-center rounded-xl bg-surface-1 px-6 py-12">
      <SuccessBurst
        playKey={key}
        title="Paiement reçu"
        description="Hôtel du Lac a réglé la facture F-2026-118, 1 250 000 FCFA."
        action={
          <button type="button" className={SECONDARY} onClick={() => setKey((k) => k + 1)}>
            <Icon.refresh className="size-3.5" />
            Rejouer
          </button>
        }
      />
    </div>
  );
}
