"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Autocomplete } from "@/registry/dahomey/ui/data/autocomplete";
import { CommandPalette, type PaletteItem } from "@/registry/dahomey/ui/data/command-palette";
import { CsvImport } from "@/registry/dahomey/ui/data/csv-import";
import { Dot, FOCUS, Icon, Keys, TOOL } from "@/registry/dahomey/ui/data/data-ui";
import { DataTable, columnsToFields } from "@/registry/dahomey/ui/data/data-table";
import { FilterBar } from "@/registry/dahomey/ui/data/filter-bar";
import { FilterBuilder } from "@/registry/dahomey/ui/data/filter-builder";
import { type FilterCondition, type FilterGroup, applyFilters } from "@/registry/dahomey/ui/data/filters";
import { KbdShortcuts } from "@/registry/dahomey/ui/data/kbd-shortcuts";
import { Property, PropertyList } from "@/registry/dahomey/ui/data/property-list";
import { RecordTabs } from "@/registry/dahomey/ui/data/record-tabs";
import { TokenInput } from "@/registry/dahomey/ui/data/token-input";
import { ViewSwitcher } from "@/registry/dahomey/ui/data/view-switcher";
import { CrmDemo } from "./crm-demo";
import { CITIES, CONTACT_COLUMNS, type Contact, IMPORT_FIELDS, OWNERS, STAGES, formatFcfa, sampleCsv } from "./sample-crm";
import { useContacts } from "./use-contacts";

export type DemoSize = "full" | "card";

const FIELDS = columnsToFields(CONTACT_COLUMNS);


const PANEL = "rounded-xl bg-surface-1 p-4 sm:p-5";

/** A live demo of one data item. */
export function DataDemo({ slug, size = "full" }: { slug: string; size?: DemoSize }) {
  switch (slug) {
    case "crm":
      return <CrmDemo />;
    case "data-table":
      return <TableDemo size={size} />;
    case "filter-bar":
      return <FilterBarDemo />;
    case "filter-builder":
      return <FilterBuilderDemo />;
    case "csv-import":
      return <CsvImport fields={IMPORT_FIELDS} noun={["contact", "contacts"]} sample={{ name: "export-contacts.csv", content: sampleCsv() }} onImport={fakeImport} />;
    case "property-list":
      return <PropertyDemo />;
    case "view-switcher":
      return <ViewDemo />;
    case "record-tabs":
      return <TabsDemo />;
    case "command-palette":
      return <PaletteDemo />;
    case "kbd-shortcuts":
      return <ShortcutsDemo />;
    case "autocomplete":
      return <AutocompleteDemo />;
    case "token-input":
      return <TokenDemo />;
    default:
      return null;
  }
}

async function fakeImport(records: unknown[], { onProgress }: { onProgress: (f: number) => void }) {
  for (let i = 0; i < records.length; i += 4) {
    onProgress(Math.min(1, (i + 4) / records.length));
    await new Promise((r) => setTimeout(r, 45));
  }
}

function TableDemo({ size }: { size: DemoSize }) {
  const [contacts, setContacts] = useContacts(10_000);
  return (
    <DataTable
      label="Contacts"
      data={contacts ?? []}
      columns={CONTACT_COLUMNS}
      getRowId={(c) => c.id}
      loading={!contacts}
      height={size === "card" ? 380 : 520}
      onCellEdit={(id, col, value) => setContacts((l) => l.map((c) => (c.id === id ? { ...c, [col]: value } : c)))}
      bulkActions={({ ids, clear }) => (
        <button
          type="button"
          className={cn(TOOL, FOCUS)}
          onClick={() => {
            const set = new Set(ids);
            setContacts((l) => l.filter((c) => !set.has(c.id)));
            clear();
          }}
        >
          <Icon.trash />
          <span>Supprimer</span>
        </button>
      )}
      toolbar={<span className="px-1 text-[13px] text-muted-foreground">Double-clique une cellule, ou Entrée, pour la modifier.</span>}
    />
  );
}

function ResultPreview({ rows }: { rows: Contact[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-lg" aria-label="Premiers résultats">
      {rows.slice(0, 5).map((c) => {
        const stage = STAGES.find((s) => s.value === c.stage);
        return (
          <li key={c.id} className="flex h-9 items-center gap-3 bg-surface-2/60 px-3 text-[13px]">
            <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
            <span className="hidden min-w-0 truncate text-muted-foreground sm:block">{c.company}</span>
            <span className="flex w-28 items-center gap-1.5 text-[12px] text-muted-foreground">
              <Dot color={stage?.color} />
              {stage?.label}
            </span>
            <span className="w-28 text-right text-[12px] tabular-nums max-sm:hidden">{c.amount ? formatFcfa(c.amount) : ""}</span>
          </li>
        );
      })}
      {rows.length === 0 && <li className="bg-surface-2/60 px-3 py-6 text-center text-[13px] text-muted-foreground">Aucun contact ne correspond.</li>}
    </ul>
  );
}

function FilterBarDemo() {
  const [contacts] = useContacts(10_000);
  const [filters, setFilters] = React.useState<FilterCondition[]>([
    { kind: "condition", id: "demo-stage", field: "stage", op: "any_of", value: ["negociation", "proposition"] },
    { kind: "condition", id: "demo-amount", field: "amount", op: "gt", value: 5_000_000 },
  ]);
  const rows = React.useMemo(() => (contacts ? applyFilters(contacts, filters, FIELDS) : []), [contacts, filters]);
  return (
    <div className={cn(PANEL, "grid gap-4")}>
      <FilterBar fields={FIELDS} value={filters} onValueChange={setFilters} resultCount={contacts ? rows.length : undefined} hotkey={false} />
      <ResultPreview rows={rows} />
    </div>
  );
}

function FilterBuilderDemo() {
  const [contacts] = useContacts(10_000);
  const [group, setGroup] = React.useState<FilterGroup>({
    kind: "group",
    id: "root",
    combinator: "and",
    children: [
      { kind: "condition", id: "b1", field: "stage", op: "none_of", value: ["perdu", "gagne"] },
      { kind: "condition", id: "b2", field: "owner", op: "any_of", value: [OWNERS[0].value, OWNERS[2].value] },
      {
        kind: "group",
        id: "g1",
        combinator: "or",
        children: [
          { kind: "condition", id: "b3", field: "amount", op: "gte", value: "10000000" },
          { kind: "condition", id: "b4", field: "tags", op: "any_of", value: ["Prioritaire"] },
        ],
      },
    ],
  });
  const rows = React.useMemo(() => (contacts ? applyFilters(contacts, group, FIELDS) : []), [contacts, group]);
  return (
    <div className="grid gap-3">
      <FilterBuilder fields={FIELDS} value={group} onValueChange={setGroup} resultCount={contacts ? rows.length : undefined} />
      <ResultPreview rows={rows} />
    </div>
  );
}

function PropertyDemo() {
  const [c, setC] = React.useState({ email: "afi.mensah@kora-studio.example", phone: "+229 01 97 42 18 63", city: "Cotonou", website: "" });
  return (
    <div className={cn(PANEL, "max-w-[520px]")}>
      <p className="mb-3 text-[15px] font-semibold">Afi Mensah</p>
      <PropertyList labelWidth="8rem">
        <Property label="E-mail" icon={<Icon.mail />} edit={{ value: c.email, onCommit: (email) => setC({ ...c, email }), type: "email" }}>
          {c.email}
        </Property>
        <Property label="Téléphone" icon={<Icon.phone />} edit={{ value: c.phone, onCommit: (phone) => setC({ ...c, phone }), type: "tel" }}>
          {c.phone}
        </Property>
        <Property label="Ville" icon={<Icon.pin />} edit={{ value: c.city, onCommit: (city) => setC({ ...c, city }) }}>
          {c.city}
        </Property>
        <Property label="Site web" icon={<Icon.building />} absent="pas de site connu" edit={{ value: c.website, onCommit: (website) => setC({ ...c, website }), type: "url", placeholder: "https://" }}>
          {c.website || null}
        </Property>
        <Property label="Responsable" icon={<Icon.user />}>
          Nadia Houngbo
        </Property>
      </PropertyList>
    </div>
  );
}

function ViewDemo() {
  const [view, setView] = React.useState<"table" | "board" | "list">("board");
  const [contacts] = useContacts(400);
  const list = contacts ?? [];
  return (
    <div className={PANEL}>
      <ViewSwitcher
        label="Vues des affaires"
        value={view}
        onValueChange={setView}
        views={[
          { value: "table", label: "Tableau", icon: <Icon.table />, count: list.length || undefined },
          { value: "board", label: "Kanban", icon: <Icon.board /> },
          { value: "list", label: "Liste", icon: <Icon.list /> },
        ]}
        actions={
          <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Keys keys="1" /> <Keys keys="2" /> <Keys keys="3" />
          </span>
        }
        hotkeys
      >
        <div className="min-h-[148px] rounded-lg bg-surface-2/50 p-3">
          {view === "board" ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STAGES.slice(0, 4).map((s) => (
                <div key={s.value} className="grid content-start gap-1.5">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium">
                    <Dot color={s.color} />
                    {s.label}
                    <span className="font-mono text-[11px] text-muted-foreground">{list.filter((c) => c.stage === s.value).length}</span>
                  </p>
                  {list
                    .filter((c) => c.stage === s.value)
                    .slice(0, 2)
                    .map((c) => (
                      <p key={c.id} className="truncate rounded-md bg-surface-1 px-2 py-1.5 text-[12px]">
                        {c.name}
                      </p>
                    ))}
                </div>
              ))}
            </div>
          ) : (
            <ul className="grid gap-px">
              {list.slice(0, 4).map((c) => (
                <li key={c.id} className={cn("flex items-center gap-3 rounded-md px-2 text-[13px]", view === "table" ? "h-8 bg-surface-1" : "h-10")}>
                  <span className="flex-1 truncate font-medium">{c.name}</span>
                  <span className="truncate text-muted-foreground">{c.company}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ViewSwitcher>
    </div>
  );
}

function TabsDemo() {
  const [tab, setTab] = React.useState("#activite");
  const tabs = [
    { href: "#apercu", label: "Aperçu" },
    { href: "#activite", label: "Activité", count: 12 },
    { href: "#notes", label: "Notes", count: 3 },
    { href: "#fichiers", label: "Fichiers" },
    { href: "#factures", label: "Factures", count: 5 },
  ];
  const text: Record<string, string> = {
    "#apercu": "Les propriétés du contact et son étape.",
    "#activite": "Douze échanges, du premier appel à la dernière relance.",
    "#notes": "Trois notes de rendez-vous.",
    "#fichiers": "Aucun fichier pour l'instant.",
    "#factures": "Cinq factures, dont une en attente.",
  };
  return (
    <div className={PANEL}>
      <RecordTabs label="Rubriques du contact" onSelect={setTab} tabs={tabs.map((t) => ({ ...t, active: t.href === tab }))} />
      <p className="pt-4 text-[13px] text-muted-foreground">{text[tab]}</p>
    </div>
  );
}

function PaletteDemo() {
  const scope = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [log, setLog] = React.useState<string[]>([]);
  const say = (s: string) => () => setLog((l) => [s, ...l].slice(0, 3));
  const items: PaletteItem[] = [
    { id: "new", label: "Nouveau contact", group: "Actions", icon: <Icon.plus />, shortcut: "c", run: say("Nouveau contact") },
    { id: "stage", label: "Changer l'étape", group: "Actions", icon: <Icon.circleDot />, page: "stage" },
    { id: "export", label: "Exporter en CSV", group: "Actions", icon: <Icon.download />, shortcut: "mod+shift+e", run: say("Export CSV") },
    { id: "go-contacts", label: "Contacts", group: "Aller à", icon: <Icon.user />, shortcut: "g c", run: say("Aller aux contacts") },
    { id: "go-companies", label: "Entreprises", group: "Aller à", icon: <Icon.building />, shortcut: "g e", run: say("Aller aux entreprises") },
    { id: "city", label: "Chercher une ville", group: "Aller à", icon: <Icon.pin />, page: "city" },
  ];
  return (
    <div ref={scope} className={cn(PANEL, "grid justify-items-start gap-3")}>
      <button type="button" onClick={() => setOpen(true)} className={cn(TOOL, FOCUS, "h-9 gap-2 px-3")}>
        <Icon.command className="text-muted-foreground" />
        Ouvrir la palette
        <Keys keys="mod+k" />
      </button>
      <p className="text-[13px] text-muted-foreground">
        Ou, le focus dans ce cadre : <Keys keys="g c" />, <Keys keys="c" />.
      </p>
      <ul className="grid gap-1 text-[12px]" aria-live="polite" aria-label="Commandes lancées">
        {log.map((l, i) => (
          <li key={i} className={cn("flex items-center gap-1.5", i > 0 && "text-muted-foreground")}>
            <Icon.enter className="size-3.5" />
            {l}
          </li>
        ))}
      </ul>
      <CommandPalette
        items={items}
        scope={scope}
        open={open}
        onOpenChange={setOpen}
        pages={[
          { id: "stage", title: "Étape", items: STAGES.map((s) => ({ id: `s-${s.value}`, label: s.label, icon: <Dot color={s.color} className="size-2.5" />, run: say(`Étape : ${s.label}`) })) },
          { id: "city", title: "Ville", items: CITIES.map((c) => ({ id: `c-${c}`, label: c, icon: <Icon.pin />, run: say(`Ville : ${c}`) })) },
        ]}
      />
    </div>
  );
}

const DEMO_SHORTCUTS = [
  { title: "Général", items: [{ keys: "mod+k", label: "Palette de commandes" }, { keys: "?", label: "Cette aide" }, { keys: "mod+/", label: "Rechercher" }] },
  { title: "Navigation", items: [{ keys: "g c", label: "Aller aux contacts" }, { keys: "g e", label: "Aller aux entreprises" }, { keys: "g r", label: "Aller aux rapports" }] },
  { title: "Édition", items: [{ keys: "c", label: "Nouveau contact" }, { keys: "e", label: "Modifier" }, { keys: "mod+enter", label: "Enregistrer" }, { keys: "esc", label: "Annuler" }] },
];

function ShortcutsDemo() {
  const scope = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  return (
    <div ref={scope} className={cn(PANEL, "grid gap-4")}>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setOpen(true)} className={cn(TOOL, FOCUS, "h-9 gap-2 px-3")}>
          <Icon.keyboard className="text-muted-foreground" />
          Raccourcis clavier
          <Keys keys="?" />
        </button>
      </div>
      <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {DEMO_SHORTCUTS.flatMap((g) => g.items)
          .slice(0, 6)
          .map((i) => (
            <div key={i.keys} className="flex h-8 items-center justify-between gap-3 text-[13px]">
              <dt className="text-muted-foreground">{i.label}</dt>
              <dd>
                <Keys keys={i.keys} />
              </dd>
            </div>
          ))}
      </dl>
      <KbdShortcuts groups={DEMO_SHORTCUTS} open={open} onOpenChange={setOpen} scope={scope} />
    </div>
  );
}

function AutocompleteDemo() {
  const [picked, setPicked] = React.useState<string | null>(null);
  const countries: Record<string, string> = { Cotonou: "Bénin", "Porto-Novo": "Bénin", "Abomey-Calavi": "Bénin", Parakou: "Bénin", Ouidah: "Bénin", Bohicon: "Bénin", Lomé: "Togo", Abidjan: "Côte d'Ivoire", Dakar: "Sénégal", Accra: "Ghana", Lagos: "Nigeria", Ouagadougou: "Burkina Faso", Niamey: "Niger", Douala: "Cameroun" };
  const items = CITIES.map((c) => ({ value: c, label: c, description: countries[c], group: countries[c], icon: <Icon.pin className="text-muted-foreground" /> }));
  return (
    <div className={cn(PANEL, "grid max-w-[460px] gap-2")}>
      <label htmlFor="ac-city" className="text-[13px] font-medium">
        Ville de livraison
      </label>
      <Autocomplete id="ac-city" label="Ville de livraison" placeholder="Cotonou, Lomé, Dakar…" items={items} onSelect={(i) => setPicked(`${i.label}, ${i.description}`)} />
      <p className="text-[12px] text-muted-foreground" aria-live="polite">
        {picked ? `Choisi : ${picked}` : "Tape « co » ou « bé » : la recherche ignore les accents."}
      </p>
    </div>
  );
}

function TokenDemo() {
  const [guests, setGuests] = React.useState<string[]>(["afi.mensah@kora-studio.example", "yao.kpodo@baobab-conseil.example"]);
  const team = OWNERS.map((o) => {
    const [f, l] = o.value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").split(" ");
    return { value: `${f}.${l}@kora-studio.example`, label: o.label, description: `${f}.${l}@kora-studio.example` };
  });
  return (
    <div className={cn(PANEL, "grid max-w-[560px] gap-2")}>
      <label htmlFor="tk-guests" className="text-[13px] font-medium">
        Invités
      </label>
      <TokenInput
        id="tk-guests"
        label="Invités"
        value={guests}
        onValueChange={setGuests}
        suggestions={team}
        validate={(v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : "Adresse e-mail invalide")}
        placeholder="nom@domaine.bj, ou un nom de l'équipe"
      />
      <p className="text-[12px] text-muted-foreground">Colle une liste séparée par des virgules : chaque adresse devient un jeton.</p>
    </div>
  );
}
