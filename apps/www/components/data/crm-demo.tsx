"use client";

/*
 * The live demo of the Données page: a small CRM built only from the data items. Ten thousand
 * contacts, filters, three views, selection with bulk actions, inline editing, a record
 * sheet, CSV import, the shortcut sheet and a command palette on ⌘K. Shortcuts listen inside
 * the demo only, so the site's own ⌘K search keeps working everywhere else.
 */

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import * as React from "react";
import { cn } from "@/lib/utils";
import { CommandPalette, type PaletteItem, type PalettePage } from "@/registry/dahomey/ui/data/command-palette";
import { CsvImport } from "@/registry/dahomey/ui/data/csv-import";
import { Dot, FOCUS, GHOST, Icon, Keys, OPTION, POPUP, TOOL } from "@/registry/dahomey/ui/data/data-ui";
import { DataTable, columnsToFields } from "@/registry/dahomey/ui/data/data-table";
import { FilterBar } from "@/registry/dahomey/ui/data/filter-bar";
import { type FilterCondition, applyFilters, createCondition, normalizeText } from "@/registry/dahomey/ui/data/filters";
import { KbdShortcuts, type ShortcutGroup } from "@/registry/dahomey/ui/data/kbd-shortcuts";
import { Property, PropertyList } from "@/registry/dahomey/ui/data/property-list";
import { RecordTabs } from "@/registry/dahomey/ui/data/record-tabs";
import { TokenInput } from "@/registry/dahomey/ui/data/token-input";
import { ViewSwitcher } from "@/registry/dahomey/ui/data/view-switcher";
import { CONTACT_COLUMNS, type Contact, IMPORT_FIELDS, OWNERS, STAGES, TAGS, formatFcfa, sampleCsv } from "./sample-crm";
import { useContacts } from "./use-contacts";

type View = "table" | "board" | "list";

const FIELDS = columnsToFields(CONTACT_COLUMNS);

const SHORTCUTS: ShortcutGroup[] = [
  {
    title: "Général",
    items: [
      { keys: "mod+k", label: "Ouvrir la palette de commandes" },
      { keys: "?", label: "Afficher cette aide" },
      { keys: "f", label: "Ajouter un filtre" },
      { keys: "i", label: "Importer un CSV" },
    ],
  },
  {
    title: "Vues",
    items: [
      { keys: "1", label: "Tableau" },
      { keys: "2", label: "Kanban" },
      { keys: "3", label: "Liste" },
      { keys: "g t", label: "Aller au tableau" },
      { keys: "g b", label: "Aller au Kanban" },
    ],
  },
  {
    title: "Tableau",
    items: [
      { keys: "down", label: "Ligne suivante (ou J)" },
      { keys: "up", label: "Ligne précédente (ou K)" },
      { keys: "space", label: "Sélectionner la ligne (ou X)" },
      { keys: "shift+down", label: "Étendre la sélection" },
      { keys: "mod+a", label: "Tout sélectionner" },
      { keys: "enter", label: "Modifier la cellule ou ouvrir la fiche" },
      { keys: "f2", label: "Modifier la cellule" },
      { keys: "esc", label: "Effacer la sélection" },
    ],
  },
  {
    title: "Palette",
    items: [
      { keys: "backspace", label: "Revenir à la page précédente" },
      { keys: "esc", label: "Revenir, puis fermer" },
    ],
  },
];

function toCsv(rows: Contact[]): string {
  const head = ["Nom", "Entreprise", "E-mail", "Téléphone", "Étape", "Montant", "Responsable", "Ville", "Dernier contact", "Étiquettes"];
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : Array.isArray(v) ? v.join(", ") : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const stage = (v: string) => STAGES.find((s) => s.value === v)?.label ?? v;
  return [head.join(";"), ...rows.map((r) => [r.name, r.company, r.email, r.phone, stage(r.stage), r.amount ?? "", r.owner, r.city, r.lastContact ?? "", r.tags].map(esc).join(";"))].join("\n");
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(["﻿", text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CrmDemo({ rows = 10_000 }: { rows?: number }) {
  const scope = React.useRef<HTMLDivElement>(null);
  const [contacts, setContacts] = useContacts(rows);
  const [filters, setFilters] = React.useState<FilterCondition[]>([]);
  const [view, setView] = React.useState<View>("table");
  const [selection, setSelection] = React.useState<string[]>([]);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(null);

  const shown = React.useMemo(() => (contacts ? applyFilters(contacts, filters, FIELDS) : []), [contacts, filters]);
  const opened = contacts?.find((c) => c.id === openId) ?? null;

  const patch = React.useCallback((ids: string[], change: Partial<Contact>) => {
    const set = new Set(ids);
    setContacts((list) => list.map((c) => (set.has(c.id) ? { ...c, ...change } : c)));
  }, [setContacts]);

  const setStageFilter = (value: string) => setFilters([{ ...createCondition(FIELDS.find((f) => f.id === "stage")!), value: [value] }]);
  const setOwnerFilter = (value: string) => setFilters([{ ...createCondition(FIELDS.find((f) => f.id === "owner")!), value: [value] }]);

  const paletteItems: PaletteItem[] = [
    { id: "search", label: "Rechercher un contact", group: "Contacts", icon: <Icon.search />, page: "search", shortcut: "/", keywords: ["chercher", "trouver"] },
    { id: "view-table", label: "Vue tableau", group: "Vues", icon: <Icon.table />, shortcut: "g t", run: () => setView("table") },
    { id: "view-board", label: "Vue Kanban", group: "Vues", icon: <Icon.board />, shortcut: "g b", run: () => setView("board") },
    { id: "view-list", label: "Vue liste", group: "Vues", icon: <Icon.list />, shortcut: "g l", run: () => setView("list") },
    { id: "filter-stage", label: "Filtrer par étape", group: "Filtres", icon: <Icon.circleDot />, page: "stage" },
    { id: "filter-owner", label: "Filtrer par responsable", group: "Filtres", icon: <Icon.user />, page: "owner" },
    { id: "filter-clear", label: "Effacer les filtres", group: "Filtres", icon: <Icon.close />, disabled: filters.length === 0, run: () => setFilters([]) },
    { id: "select-shown", label: "Sélectionner les contacts affichés", group: "Actions", icon: <Icon.check />, hint: `${shown.length.toLocaleString("fr-FR")}`, run: () => setSelection(shown.map((c) => c.id)) },
    {
      id: "export",
      label: selection.length ? "Exporter la sélection en CSV" : "Exporter les contacts affichés en CSV",
      group: "Actions",
      icon: <Icon.download />,
      shortcut: "mod+shift+e",
      run: () => {
        const ids = new Set(selection);
        download("contacts.csv", toCsv(selection.length ? (contacts ?? []).filter((c) => ids.has(c.id)) : shown));
      },
    },
    { id: "import", label: "Importer un CSV", group: "Actions", icon: <Icon.upload />, shortcut: "i", run: () => setImportOpen(true) },
    { id: "help", label: "Raccourcis clavier", group: "Aide", icon: <Icon.keyboard />, shortcut: "?", run: () => setHelpOpen(true) },
  ];

  const paletteBases = (prefix: string, opts: typeof STAGES, run: (v: string) => void): PaletteItem[] =>
    opts.map((o) => ({
      id: `${prefix}-${o.value}`,
      label: o.label,
      icon: <Dot color={o.color} className="size-2.5" />,
      hint: contacts ? `${contacts.filter((c) => (prefix === "stage" ? c.stage : c.owner) === o.value).length.toLocaleString("fr-FR")}` : undefined,
      run: () => run(o.value),
    }));

  const pages: PalettePage[] = [
    { id: "stage", title: "Étape", placeholder: "Choisir une étape…", items: paletteBases("stage", STAGES, setStageFilter) },
    { id: "owner", title: "Responsable", placeholder: "Choisir un responsable…", items: paletteBases("owner", OWNERS, setOwnerFilter) },
    {
      id: "search",
      title: "Contacts",
      placeholder: "Nom, entreprise ou e-mail…",
      items: (q) => {
        if (!contacts) return [];
        const n = normalizeText(q);
        const found = n ? contacts.filter((c) => normalizeText(`${c.name} ${c.company} ${c.email}`).includes(n)) : contacts;
        return found.slice(0, 12).map((c) => ({ id: `open-${c.id}`, label: c.name, hint: c.company, icon: <Icon.user />, run: () => setOpenId(c.id) }));
      },
    },
  ];

  const bulk = ({ ids, clear }: { ids: string[]; clear: () => void }) => (
    <>
      <Menu.Root>
        <Menu.Trigger className={cn(GHOST, FOCUS, "text-foreground")}>
          <Icon.circleDot />
          <span>Étape</span>
        </Menu.Trigger>
        <Menu.Portal container={scope}>
          <Menu.Positioner side="top" align="center" sideOffset={8} className="z-50">
            <Menu.Popup className={cn(POPUP, "w-44 p-1")}>
              {STAGES.map((s) => (
                <Menu.Item key={s.value} className={OPTION} onClick={() => patch(ids, { stage: s.value })}>
                  <Dot color={s.color} />
                  {s.label}
                </Menu.Item>
              ))}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <button
        type="button"
        className={cn(GHOST, FOCUS, "text-foreground")}
        onClick={() => {
          const set = new Set(ids);
          download("contacts.csv", toCsv((contacts ?? []).filter((c) => set.has(c.id))));
        }}
      >
        <Icon.download />
        <span>Exporter</span>
      </button>
      <button
        type="button"
        className={cn(GHOST, FOCUS, "text-foreground")}
        onClick={() => {
          const set = new Set(ids);
          setContacts((list) => list.filter((c) => !set.has(c.id)));
          clear();
        }}
      >
        <Icon.trash />
        <span>Supprimer</span>
      </button>
    </>
  );

  const views = [
    { value: "table" as const, label: "Tableau", icon: <Icon.table /> },
    { value: "board" as const, label: "Kanban", icon: <Icon.board /> },
    { value: "list" as const, label: "Liste", icon: <Icon.list /> },
  ];

  return (
    <div ref={scope} className="relative grid min-w-0 gap-3" data-testid="crm-demo">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto flex min-w-0 items-baseline gap-2">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Contacts</h3>
          <span className="font-mono text-[12px] text-muted-foreground tabular-nums">{contacts ? contacts.length.toLocaleString("fr-FR") : "…"}</span>
        </div>
        <button type="button" onClick={() => setPaletteOpen(true)} className={cn(TOOL, FOCUS, "gap-2 text-muted-foreground")} aria-keyshortcuts="Meta+K Control+K">
          <Icon.command />
          <span className="max-sm:sr-only">Commandes</span>
          <Keys keys="mod+k" />
        </button>
        <button type="button" onClick={() => setImportOpen(true)} className={cn(TOOL, FOCUS)}>
          <Icon.upload className="text-muted-foreground" />
          <span className="max-sm:sr-only">Importer</span>
        </button>
        <button type="button" onClick={() => setHelpOpen(true)} className={cn(GHOST, FOCUS, "w-8 justify-center px-0")} aria-label="Raccourcis clavier" aria-keyshortcuts="?">
          <Icon.keyboard />
        </button>
      </div>

      <ViewSwitcher label="Vues des contacts" value={view} onValueChange={setView} views={views} hotkeys hotkeyScope={scope}>
        {view === "table" && (
          <DataTable
            label="Contacts"
            data={shown}
            columns={CONTACT_COLUMNS}
            getRowId={(c) => c.id}
            loading={!contacts}
            selection={selection}
            onSelectionChange={setSelection}
            bulkActions={bulk}
            onCellEdit={(id, col, value) => patch([id], { [col]: value } as Partial<Contact>)}
            onRowOpen={(c) => setOpenId(c.id)}
            defaultSorting={[{ id: "lastContact", desc: true }]}
            height="min(560px, 70vh)"
            className="bg-surface-1"
            toolbar={<FilterBar fields={FIELDS} value={filters} onValueChange={setFilters} hotkeyScope={scope} resultCount={shown.length} />}
            empty={
              <>
                <Icon.filter className="mb-1 size-6 text-muted-foreground" />
                <p className="text-[14px] font-medium">Aucun contact ne correspond</p>
                <p className="text-[13px] text-muted-foreground">Retire un filtre ou élargis une valeur.</p>
                <button type="button" onClick={() => setFilters([])} className={cn(TOOL, FOCUS, "mt-2")}>
                  Effacer les filtres
                </button>
              </>
            }
          />
        )}
        {view === "board" && (
          <div className="grid gap-3">
            <div className="rounded-xl bg-surface-1 px-2.5 py-2">
              <FilterBar fields={FIELDS} value={filters} onValueChange={setFilters} hotkeyScope={scope} resultCount={shown.length} />
            </div>
            <Board contacts={shown} onOpen={setOpenId} />
          </div>
        )}
        {view === "list" && (
          <div className="grid gap-3">
            <div className="rounded-xl bg-surface-1 px-2.5 py-2">
              <FilterBar fields={FIELDS} value={filters} onValueChange={setFilters} hotkeyScope={scope} resultCount={shown.length} />
            </div>
            <List contacts={shown} onOpen={setOpenId} />
          </div>
        )}
      </ViewSwitcher>

      <CommandPalette items={paletteItems} pages={pages} open={paletteOpen} onOpenChange={setPaletteOpen} scope={scope} recent={{ storageKey: "dahomey-demo-crm-recent" }} label="Commandes du CRM" />
      <KbdShortcuts groups={SHORTCUTS} open={helpOpen} onOpenChange={setHelpOpen} scope={scope} />

      <Dialog.Root open={importOpen} onOpenChange={setImportOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-1.5rem)] w-[min(880px,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-popover shadow-[0_24px_64px_-24px_rgb(0_0_0/0.6)] ring-1 ring-border outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none">
            <div className="flex items-center justify-between px-5 pt-4">
              <Dialog.Title className="text-[15px] font-semibold">Importer des contacts</Dialog.Title>
              <Dialog.Close aria-label="Fermer" className={cn(GHOST, FOCUS, "w-8 justify-center px-0")}>
                <Icon.close />
              </Dialog.Close>
            </div>
            <CsvImport
              className="bg-transparent"
              fields={IMPORT_FIELDS}
              noun={["contact", "contacts"]}
              sample={{ name: "export-contacts.csv", content: sampleCsv() }}
              onDone={() => setImportOpen(false)}
              onImport={async (records, { onProgress }) => {
                const added: Contact[] = [];
                const today = new Date();
                for (let i = 0; i < records.length; i++) {
                  const r = records[i];
                  const stage = STAGES.find((s) => normalizeText(s.label) === normalizeText(String(r.stage ?? "")))?.value ?? "piste";
                  added.push({
                    id: `imp-${Date.now().toString(36)}-${i}`,
                    name: String(r.name ?? ""),
                    company: String(r.company ?? ""),
                    email: String(r.email ?? ""),
                    phone: String(r.phone ?? ""),
                    stage,
                    amount: typeof r.amount === "number" ? r.amount : null,
                    owner: OWNERS[0].value,
                    city: String(r.city ?? ""),
                    lastContact: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
                    tags: [],
                    subscribed: false,
                  });
                  // Hand the frame back every few rows so the bar shows the real progress.
                  if (i % 6 === 5) {
                    onProgress((i + 1) / records.length);
                    await new Promise((res) => setTimeout(res, 40));
                  }
                }
                setContacts((list) => [...added, ...list]);
                setFilters([]);
              }}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <RecordSheet contact={opened} onClose={() => setOpenId(null)} onChange={(change) => opened && patch([opened.id], change)} />
    </div>
  );
}

/* ------------------------------------------------------------------ views */

function Board({ contacts, onOpen }: { contacts: Contact[]; onOpen: (id: string) => void }) {
  const columns = STAGES.map((s) => {
    const list = contacts.filter((c) => c.stage === s.value);
    return { stage: s, list, total: list.reduce((sum, c) => sum + (c.amount ?? 0), 0) };
  });
  return (
    <div className="flex items-start gap-2.5 overflow-x-auto pb-2 [scrollbar-width:thin]" role="list" aria-label="Contacts par étape">
      {columns.map(({ stage, list, total }) => (
        <section key={stage.value} role="listitem" aria-label={`${stage.label}, ${list.length} contacts`} className="flex w-[248px] shrink-0 flex-col rounded-xl bg-surface-1">
          <header className="flex items-center gap-2 px-3 pt-3 pb-2">
            <Dot color={stage.color} />
            <span className="text-[13px] font-medium">{stage.label}</span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{list.length.toLocaleString("fr-FR")}</span>
            <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">{formatFcfa(total)}</span>
          </header>
          <ul className="grid max-h-[480px] gap-1.5 overflow-y-auto px-2 pb-2 [scrollbar-width:thin]">
            {list.slice(0, 40).map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onOpen(c.id)} className="grid w-full cursor-pointer gap-1 rounded-lg bg-surface-2 p-2.5 text-left transition-colors hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  <span className="truncate text-[13px] font-medium">{c.name}</span>
                  <span className="truncate text-[12px] text-muted-foreground">{c.company}</span>
                  <span className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="tabular-nums">{c.amount ? formatFcfa(c.amount) : <span className="text-muted-foreground">sans montant</span>}</span>
                    <span className="truncate text-muted-foreground">{c.city}</span>
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="rounded-lg bg-surface-2/50 px-2.5 py-3 text-center text-[12px] text-muted-foreground">Aucun contact à cette étape</li>}
            {list.length > 40 && <li className="px-1 py-1.5 text-[12px] text-muted-foreground">{`40 premiers sur ${list.length.toLocaleString("fr-FR")}`}</li>}
          </ul>
        </section>
      ))}
    </div>
  );
}

function List({ contacts, onOpen }: { contacts: Contact[]; onOpen: (id: string) => void }) {
  const first = contacts.slice(0, 60);
  return (
    <div className="rounded-xl bg-surface-1 p-1.5">
      <ul className="grid max-h-[520px] gap-px overflow-y-auto [scrollbar-width:thin]" aria-label="Contacts">
        {first.map((c) => {
          const stage = STAGES.find((s) => s.value === c.stage);
          return (
            <li key={c.id}>
              <button type="button" onClick={() => onOpen(c.id)} className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <span aria-hidden="true" className="grid size-7 shrink-0 place-content-center rounded-full bg-surface-3 text-[11px] font-semibold text-muted-foreground">
                  {c.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{c.name}</span>
                  <span className="block truncate text-[12px] text-muted-foreground">
                    {c.company} · {c.city}
                  </span>
                </span>
                <span className="hidden items-center gap-1.5 text-[12px] text-muted-foreground sm:flex">
                  <Dot color={stage?.color} />
                  {stage?.label}
                </span>
                <span className="w-28 shrink-0 text-right text-[12px] tabular-nums max-sm:hidden">{c.amount ? formatFcfa(c.amount) : ""}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {contacts.length > first.length && <p className="px-3 py-2 text-[12px] text-muted-foreground">{`60 premiers sur ${contacts.length.toLocaleString("fr-FR")} · la vue tableau les affiche tous`}</p>}
      {contacts.length === 0 && <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">Aucun contact ne correspond.</p>}
    </div>
  );
}

/* ----------------------------------------------------------- record sheet */

function RecordSheet({ contact, onClose, onChange }: { contact: Contact | null; onClose: () => void; onChange: (change: Partial<Contact>) => void }) {
  const [tab, setTab] = React.useState("apercu");
  const [last, setLast] = React.useState<Contact | null>(contact);
  if (contact && contact !== last) setLast(contact);
  const c = contact ?? last;
  const stage = STAGES.find((s) => s.value === c?.stage);
  return (
    <Dialog.Root open={!!contact} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/50" />
        <Dialog.Popup className="fixed inset-y-2 right-2 z-50 flex w-[min(440px,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl bg-popover shadow-[0_24px_64px_-24px_rgb(0_0_0/0.6)] ring-1 ring-border outline-none transition-[translate,opacity] duration-250 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:translate-x-[calc(100%+1rem)] data-starting-style:translate-x-[calc(100%+1rem)] motion-reduce:transition-none">
          {c && (
            <>
              <div className="flex items-start gap-3 px-5 pt-5">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-content-center rounded-full bg-surface-3 text-[13px] font-semibold text-muted-foreground">
                  {c.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="truncate text-[16px] font-semibold tracking-[-0.01em]">{c.name || "Sans nom"}</Dialog.Title>
                  <Dialog.Description className="flex items-center gap-1.5 truncate text-[13px] text-muted-foreground">
                    {c.company}
                    <span aria-hidden="true">·</span>
                    <Dot color={stage?.color} />
                    {stage?.label}
                  </Dialog.Description>
                </div>
                <Dialog.Close aria-label="Fermer la fiche" className={cn(GHOST, FOCUS, "w-8 justify-center px-0")}>
                  <Icon.close />
                </Dialog.Close>
              </div>
              <RecordTabs
                label="Rubriques du contact"
                className="mt-4 px-5"
                onSelect={(href) => setTab(href.slice(1))}
                tabs={[
                  { href: "#apercu", label: "Aperçu", active: tab === "apercu" },
                  { href: "#etiquettes", label: "Étiquettes", count: c.tags.length, active: tab === "etiquettes" },
                ]}
              />
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                {tab === "apercu" ? (
                  <PropertyList labelWidth="8.5rem">
                    <Property label="E-mail" icon={<Icon.mail />} edit={{ value: c.email, onCommit: (v) => onChange({ email: v }), type: "email" }}>
                      {c.email}
                    </Property>
                    <Property label="Téléphone" icon={<Icon.phone />} edit={{ value: c.phone, onCommit: (v) => onChange({ phone: v }), type: "tel" }}>
                      {c.phone}
                    </Property>
                    <Property label="Entreprise" icon={<Icon.building />} edit={{ value: c.company, onCommit: (v) => onChange({ company: v }) }}>
                      {c.company}
                    </Property>
                    <Property label="Ville" icon={<Icon.pin />} edit={{ value: c.city, onCommit: (v) => onChange({ city: v }) }}>
                      {c.city}
                    </Property>
                    <Property
                      label="Montant"
                      icon={<Icon.coin />}
                      absent="pas encore estimé"
                      edit={{
                        value: c.amount === null ? "" : String(c.amount),
                        type: "number",
                        onCommit: (v) => {
                          const n = Number(v.replace(/\s/g, "").replace(",", "."));
                          onChange({ amount: v.trim() === "" || !Number.isFinite(n) ? null : n });
                        },
                      }}
                    >
                      {c.amount === null ? null : formatFcfa(c.amount)}
                    </Property>
                    <Property label="Responsable" icon={<Icon.user />}>
                      {c.owner}
                    </Property>
                    <Property label="Dernier contact" icon={<Icon.clock />} absent="jamais contacté">
                      {c.lastContact ? new Date(`${c.lastContact}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : null}
                    </Property>
                  </PropertyList>
                ) : (
                  <div className="grid gap-2">
                    <label htmlFor="crm-tags" className="text-[13px] font-medium">
                      Étiquettes
                    </label>
                    <TokenInput id="crm-tags" label="Étiquettes du contact" value={c.tags} onValueChange={(tags) => onChange({ tags })} suggestions={TAGS.map((t) => t.value)} placeholder="Ajouter une étiquette…" />
                    <p className="text-[12px] text-muted-foreground">Entrée ou virgule pour ajouter, Retour arrière pour retirer.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
