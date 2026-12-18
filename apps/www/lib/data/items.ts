/*
 * The data family (« Données et clavier »): one entry per registry item of
 * registry-data.json, with its French copy, its API and its keyboard notes.
 * items.test.ts checks this list against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type DataSection = "tableaux" | "filtres" | "import" | "clavier";

export const DATA_SECTIONS: { id: DataSection; label: string }[] = [
  { id: "tableaux", label: "Tableaux" },
  { id: "filtres", label: "Filtres" },
  { id: "import", label: "Import" },
  { id: "clavier", label: "Clavier" },
];

export type DataItem = {
  slug: string;
  section: DataSection;
  title: string;
  lead: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const LOCALE: ItemProp = { prop: "locale", type: '"fr" | "en"', default: '"fr"', text: "Langue des libellés, des nombres et des dates." };

export const DATA_ITEMS: DataItem[] = [
  {
    slug: "data-table",
    section: "tableaux",
    title: "Tableau de données",
    lead: "Grille dense au clavier : tri multiple, colonnes à masquer, redimensionner et déplacer, en-tête et première colonne fixes, 10 000 lignes virtualisées, sélection avec barre d'actions flottante, édition en place, pagination ou défilement infini.",
    usage: `import { DataTable, type DataColumn } from "@/components/dahomey/data/data-table"

const columns: DataColumn<Contact>[] = [
  { id: "name", header: "Nom", pinned: true, width: 220, editable: true },
  { id: "stage", header: "Étape", type: "select", options: STAGES, editable: true },
  { id: "amount", header: "Montant", type: "number", align: "end" },
  { id: "lastContact", header: "Dernier contact", type: "date" },
]

<DataTable
  label="Contacts"
  data={contacts}
  columns={columns}
  getRowId={(c) => c.id}
  onCellEdit={(id, column, value) => save(id, column, value)}
  bulkActions={({ ids, clear }) => <button onClick={() => archive(ids).then(clear)}>Archiver</button>}
/>`,
    a11y: [
      "Le corps est une grille ARIA à un seul arrêt de tabulation : flèches ou H J K L pour se déplacer, Page haut/bas par écran, Début/Fin, Ctrl + Début/Fin pour les coins.",
      "Espace ou X sélectionne la ligne, Maj + flèches étend la sélection, ⌘A sélectionne tout, Échap efface. Maj + clic sur une case sélectionne une plage.",
      "Entrée ou F2 édite une cellule modifiable : Entrée valide, Tab valide et passe à droite, Échap annule. Entrée sur une autre cellule ouvre la ligne.",
      "Chaque en-tête triable est un bouton avec aria-sort ; Maj + clic ajoute un tri. Le menu de colonne trie, déplace à gauche ou à droite et masque, sans souris.",
      "La poignée de largeur est un séparateur ARIA avec sa valeur ; tri, édition et changement de page sont annoncés dans une zone live.",
    ],
    api: [
      { prop: "data / columns / getRowId", type: "Row[] / DataColumn[] / (row) => string", text: "Les lignes, les colonnes et l'identifiant stable d'une ligne (par défaut row.id)." },
      { prop: "label", type: "string", text: "Nom accessible de la grille." },
      { prop: "sorting / defaultSorting / onSortingChange", type: "SortRule[]", text: "Tri contrôlé ou non. Les cellules vides restent en bas dans les deux sens." },
      { prop: "selection / onSelectionChange", type: "string[]", text: "Identifiants sélectionnés. selectable={false} retire la colonne de cases." },
      { prop: "bulkActions", type: "({ ids, clear }) => ReactNode", text: "Boutons de la barre flottante qui apparaît dès qu'une ligne est sélectionnée." },
      { prop: "onCellEdit", type: "(rowId, columnId, value) => void", text: "Après une édition en place (colonnes editable de type texte, nombre ou choix)." },
      { prop: "onRowOpen", type: "(row) => void", text: "Entrée, double-clic ou bouton « Ouvrir » de la première colonne." },
      { prop: "pageSize", type: "number", text: "Pagine au lieu de tout faire défiler." },
      { prop: "onEndReached / hasMore / loadingMore", type: "() => void / boolean", text: "Défilement infini : la suite est demandée quand les dernières lignes arrivent." },
      { prop: "loading / empty", type: "boolean / ReactNode", text: "Squelettes pendant le chargement ; message quand il n'y a rien." },
      { prop: "toolbar", type: "ReactNode", text: "Barre au-dessus de la grille (filtres, vues). Le menu Colonnes est à droite." },
      { prop: "density / height", type: '"compact" | "comfortable" / CSS', default: '"compact" / 560', text: "Hauteur des lignes (36 ou 44 px) et de la zone qui défile." },
      LOCALE,
    ],
  },
  {
    slug: "view-switcher",
    section: "tableaux",
    title: "Sélecteur de vue",
    lead: "Tableau, tableau Kanban, liste : les vues d'une même collection en onglets, avec un curseur qui glisse, un compteur par vue, les touches 1 à 9 et les actions de la vue sur la même ligne.",
    usage: `import { ViewSwitcher } from "@/components/dahomey/data/view-switcher"

<ViewSwitcher
  label="Vues des contacts"
  value={view}
  onValueChange={setView}
  hotkeys
  views={[
    { value: "table", label: "Tableau", icon: <TableIcon /> },
    { value: "board", label: "Kanban", icon: <BoardIcon /> },
    { value: "list", label: "Liste", icon: <ListIcon /> },
  ]}
  actions={<button>Nouveau</button>}
>
  {view === "table" ? <Table /> : view === "board" ? <Board /> : <List />}
</ViewSwitcher>`,
    a11y: [
      "Onglets Base UI : un arrêt de tabulation, flèches entre les vues, Entrée ou Espace pour ouvrir.",
      "Avec hotkeys, les touches 1 à 9 ouvrent les vues hors des champs de saisie ; aria-keyshortcuts les annonce.",
      "Le panneau porte aria-busy pendant pending et s'estompe au lieu de disparaître.",
    ],
    api: [
      { prop: "label", type: "string", text: "Nom accessible de la liste d'onglets." },
      { prop: "value / onValueChange", type: "V / (value: V) => void", text: "Vue affichée." },
      { prop: "views", type: "{ value, label, icon?, count? }[]", text: "Les vues, avec un compteur facultatif." },
      { prop: "actions", type: "ReactNode", text: "Contrôles de la vue, à droite de la ligne." },
      { prop: "hotkeys / hotkeyScope", type: "boolean / RefObject", default: "false", text: "Touches 1 à 9, sur la fenêtre ou dans un élément." },
      { prop: "pending", type: "boolean", default: "false", text: "La vue choisie charge : le panneau s'estompe." },
    ],
  },
  {
    slug: "property-list",
    section: "tableaux",
    title: "Liste de propriétés",
    lead: "Les propriétés d'une fiche, libellé à gauche et valeur à droite, alignées par une seule variable CSS. Une valeur absente dit ce qui manque ; une valeur se modifie en place.",
    usage: `import { Property, PropertyList } from "@/components/dahomey/data/property-list"

<PropertyList labelWidth="8rem">
  <Property label="E-mail" icon={<MailIcon />} edit={{ value: email, onCommit: setEmail, type: "email" }}>
    {email}
  </Property>
  <Property label="Téléphone" absent="non renseigné" />
</PropertyList>`,
    a11y: [
      "Une liste de définitions (dl, dt, dd) : chaque libellé est lié à sa valeur.",
      "Une propriété modifiable est un bouton : Entrée ouvre le champ, Entrée enregistre, Échap annule, le focus revient sur le bouton.",
      "Le libellé n'est pas sélectionnable, la valeur l'est : glisser sur la fiche copie les valeurs, pas les mots qui les nomment.",
    ],
    api: [
      { prop: "labelWidth", type: "CSS", default: '"9rem"', text: "Largeur de la colonne des libellés (sur PropertyList)." },
      { prop: "label / icon", type: "string / ReactNode", text: "Libellé de la propriété et son pictogramme de 16 px." },
      { prop: "children", type: "ReactNode", text: "La valeur. undefined, null, false ou vide affichent absent." },
      { prop: "absent", type: "string", default: '"non renseigné"', text: "Ce qui est vrai quand il n'y a pas de valeur. Jamais un tiret." },
      { prop: "edit", type: "{ value, onCommit, type?, placeholder? }", text: "Rend la valeur modifiable en place." },
    ],
  },
  {
    slug: "record-tabs",
    section: "tableaux",
    title: "Onglets de fiche",
    lead: "Les rubriques d'une fiche (Activité, Notes, Fichiers) en liens, avec un filet d'un pixel et un soulignement à la couleur du thème qui glisse vers l'onglet courant.",
    usage: `import { RecordTabs } from "@/components/dahomey/data/record-tabs"
import Link from "next/link"

<RecordTabs
  label="Rubriques du contact"
  tabs={[
    { href: "/contacts/42", label: "Aperçu", active: true },
    { href: "/contacts/42/activite", label: "Activité", count: 12, active: false },
  ]}
  render={(props) => <Link {...props} />}
/>`,
    a11y: [
      "Une navigation (nav) de liens : l'onglet courant porte aria-current=\"page\", le bouton Retour du navigateur fonctionne.",
      "Avec onSelect, les liens restent des liens (clic milieu, copie d'adresse) et changent seulement le contenu de la page.",
      "Sur un écran étroit la ligne défile d'elle-même et l'onglet courant reste visible.",
    ],
    api: [
      { prop: "label", type: "string", text: "Nom accessible de la navigation." },
      { prop: "tabs", type: "{ href, label, active, icon?, count? }[]", text: "Les rubriques." },
      { prop: "render", type: "(props) => ReactNode", default: "<a>", text: "Le composant de lien du routeur (Next Link)." },
      { prop: "onSelect", type: "(href) => void", text: "Pour un contenu déjà dans la page : remplace la navigation." },
    ],
  },
  {
    slug: "filter-bar",
    section: "filtres",
    title: "Barre de filtres",
    lead: "Des filtres en pastilles façon Linear : F ouvre le sélecteur, on tape un champ ou directement une valeur, chaque pastille change d'opérateur, de valeur ou se retire.",
    usage: `import { FilterBar } from "@/components/dahomey/data/filter-bar"
import { applyFilters, type FilterField } from "@/components/dahomey/data/filters"

const fields: FilterField<Deal>[] = [
  { id: "stage", label: "Étape", type: "select", options: STAGES },
  { id: "amount", label: "Montant", type: "number" },
  { id: "closes", label: "Clôture", type: "date" },
]

const [filters, setFilters] = useState([])
const rows = applyFilters(deals, filters, fields)

<FilterBar fields={fields} value={filters} onValueChange={setFilters} resultCount={rows.length} />`,
    a11y: [
      "F ouvre le sélecteur hors des champs de saisie ; flèches, Entrée et Retour arrière (vide) pour revenir aux champs.",
      "Chaque pastille est trois commandes nommées : l'opérateur (menu), la valeur (même sélecteur) et Retirer le filtre.",
      "Les ajouts, retraits et l'effacement sont annoncés dans une zone live ; Effacer rend le focus au bouton Filtrer.",
    ],
    api: [
      { prop: "fields", type: "FilterField[]", text: "Champs filtrables : id, label, type (text, number, date, select, multi, boolean), options." },
      { prop: "value / defaultValue / onValueChange", type: "FilterCondition[]", text: "Les conditions, jointes par ET." },
      { prop: "hotkey / hotkeyScope", type: "string | false / RefObject", default: '"f"', text: "Touche qui ouvre le sélecteur, et où elle écoute." },
      { prop: "resultCount", type: "number", text: "Nombre de résultats affiché après les pastilles." },
      LOCALE,
    ],
  },
  {
    slug: "filter-builder",
    section: "filtres",
    title: "Constructeur de filtres",
    lead: "Des conditions « champ, opérateur, valeur » liées par ET ou OU, avec des sous-groupes, lues comme une phrase. Les opérateurs suivent le type du champ.",
    usage: `import { FilterBuilder } from "@/components/dahomey/data/filter-builder"
import { applyFilters, createGroup } from "@/components/dahomey/data/filters"

const [group, setGroup] = useState(() => createGroup("and"))
const rows = applyFilters(deals, group, fields)

<FilterBuilder fields={fields} value={group} onValueChange={setGroup} resultCount={rows.length} />`,
    a11y: [
      "Chaque ligne est faite de listes Base UI nommées (Champ, Opérateur) et d'un champ de valeur nommé : tout se règle au clavier.",
      "Un sous-groupe est un groupe ARIA nommé « Groupe de conditions » ; sa liaison ET/OU est une liste nommée.",
      "Une condition incomplète ne filtre pas : ajouter une ligne ne vide jamais le tableau.",
    ],
    api: [
      { prop: "fields", type: "FilterField[]", text: "Les champs, comme pour la barre de filtres." },
      { prop: "value / defaultValue / onValueChange", type: "FilterGroup", text: "L'arbre des conditions." },
      { prop: "maxDepth", type: "number", default: "2", text: "Profondeur des groupes (la racine et un niveau de sous-groupes)." },
      { prop: "resultCount", type: "number", text: "Nombre de résultats dans le pied." },
      LOCALE,
    ],
  },
  {
    slug: "csv-import",
    section: "import",
    title: "Import CSV",
    lead: "Quatre étapes : déposer le fichier, associer ses colonnes à tes champs (propositions par nom et alias), vérifier chaque ligne avec ses erreurs, importer avec une vraie progression.",
    usage: `import { CsvImport, type ImportField } from "@/components/dahomey/data/csv-import"

const fields: ImportField[] = [
  { id: "name", label: "Nom", required: true, aliases: ["contact"] },
  { id: "email", label: "E-mail", type: "email", required: true, aliases: ["courriel", "mail"] },
  { id: "amount", label: "Montant", type: "number" },
]

<CsvImport
  fields={fields}
  noun={["contact", "contacts"]}
  onImport={async (records, { onProgress }) => {
    for (let i = 0; i < records.length; i += 100) {
      await api.create(records.slice(i, i + 100))
      onProgress((i + 100) / records.length)
    }
  }}
/>`,
    a11y: [
      "La zone de dépôt a un vrai bouton « parcours tes fichiers » ; le format et la taille acceptés sont décrits.",
      "À chaque étape le focus va au titre de l'étape et l'étape est annoncée ; la liste des étapes porte aria-current=\"step\".",
      "Chaque erreur nomme sa ligne de tableur, le champ et la valeur ; les cellules en erreur portent le message en texte.",
      "La progression est une progressbar avec sa valeur réelle ; la fin est annoncée.",
    ],
    api: [
      { prop: "fields", type: "ImportField[]", text: "Champs : id, label, type (text, email, number, date, phone, url, select), required, aliases, options, validate." },
      { prop: "onImport", type: "(records, { onProgress }) => Promise<void>", text: "Reçoit les enregistrements typés ; onProgress(0 → 1) remplit la barre." },
      { prop: "noun", type: "[string, string]", default: '["ligne", "lignes"]', text: "Ce qu'est un enregistrement, au singulier et au pluriel." },
      { prop: "sample", type: "{ name, content }", text: "Un fichier d'exemple proposé à la première étape." },
      { prop: "maxSize", type: "number", default: "5 Mo", text: "Plus gros fichier accepté, en octets." },
      { prop: "onDone", type: "() => void", text: "Affiche « Terminé » à la fin." },
      LOCALE,
    ],
  },
  {
    slug: "command-palette",
    section: "clavier",
    title: "Palette de commandes",
    lead: "⌘K ouvre toutes les commandes de l'application : groupes, récents, raccourcis affichés et actifs (séquences « G puis C » comprises), sous-pages avec retour et recherche dans les données.",
    usage: `import { CommandPalette } from "@/components/dahomey/data/command-palette"

<CommandPalette
  items={[
    { id: "new", label: "Nouveau contact", group: "Actions", shortcut: "c", run: create },
    { id: "stage", label: "Changer l'étape", group: "Actions", page: "stage" },
    { id: "go-board", label: "Vue Kanban", group: "Aller à", shortcut: "g b", run: () => setView("board") },
  ]}
  pages={[
    { id: "stage", title: "Étape", items: STAGES.map((s) => ({ id: s.value, label: s.label, run: () => move(s.value) })) },
  ]}
  recent={{ storageKey: "crm-recent" }}
/>`,
    a11y: [
      "Un dialogue nommé dont le champ est une combobox cmdk : flèches, Entrée, Début/Fin ; la liste boucle.",
      "Retour arrière dans un champ vide ou Échap reviennent d'une sous-page ; un second Échap ferme et rend le focus.",
      "Les raccourcis des commandes ne répondent pas pendant la saisie dans un champ, sauf ceux avec ⌘ ou Ctrl.",
      "Avec scope, ⌘K et les raccourcis n'écoutent que dans un élément (une démo, un panneau).",
    ],
    api: [
      { prop: "items", type: "PaletteItem[]", text: "Commandes : id, label, group, icon, hint, keywords, shortcut, page, run, keepOpen." },
      { prop: "pages", type: "PalettePage[]", text: "Sous-pages ; items peut être une fonction de la recherche (recherche dans les données)." },
      { prop: "open / onOpenChange", type: "boolean", text: "Ouverture contrôlée ou non." },
      { prop: "hotkey", type: "string | false", default: '"mod+k"', text: "Raccourci qui ouvre et ferme la palette." },
      { prop: "scope / container", type: "RefObject", text: "Où écoutent les raccourcis ; où monter le dialogue." },
      { prop: "bindShortcuts", type: "boolean", default: "true", text: "Lier les raccourcis des commandes quand la palette est fermée." },
      { prop: "recent", type: "boolean | { storageKey?, max? }", default: "true", text: "Commandes récentes en tête ; storageKey les garde d'une visite à l'autre." },
      LOCALE,
    ],
  },
  {
    slug: "kbd-shortcuts",
    section: "clavier",
    title: "Aide des raccourcis",
    lead: "Tous les raccourcis de l'application dans un panneau, par groupes, avec une recherche, écrits à la manière de la plateforme (⌘ sur Mac, Ctrl ailleurs). « ? » l'ouvre.",
    usage: `import { KbdShortcuts } from "@/components/dahomey/data/kbd-shortcuts"

<KbdShortcuts
  groups={[
    { title: "Général", items: [{ keys: "mod+k", label: "Palette de commandes" }, { keys: "?", label: "Cette aide" }] },
    { title: "Navigation", items: [{ keys: "g c", label: "Aller aux contacts" }] },
  ]}
/>`,
    a11y: [
      "Un dialogue avec titre et description (le nombre de raccourcis) ; le focus y entre et revient au déclencheur.",
      "Chaque raccourci est une paire terme/définition ; les touches dessinées sont doublées d'un texte pour les lecteurs d'écran.",
      "« ? » ne s'ouvre pas pendant la saisie dans un champ.",
    ],
    api: [
      { prop: "groups", type: "{ title, items: { keys, label }[] }[]", text: "Les raccourcis par groupe ; keys s'écrit « mod+k », « shift+? » ou « g c »." },
      { prop: "open / onOpenChange", type: "boolean", text: "Ouverture contrôlée ou non." },
      { prop: "hotkey", type: "string | false", default: '"?"', text: "Touche qui ouvre le panneau." },
      { prop: "scope / container", type: "RefObject", text: "Où écoute la touche ; où monter le panneau." },
      LOCALE,
    ],
  },
  {
    slug: "autocomplete",
    section: "clavier",
    title: "Saisie semi-automatique",
    lead: "Un champ qui propose en tapant, par groupes, la partie trouvée surlignée. Liste filtrée sur place (accents ignorés) ou chargée à la demande, réponses périmées ignorées.",
    usage: `import { Autocomplete } from "@/components/dahomey/data/autocomplete"

<Autocomplete
  label="Ville"
  placeholder="Cotonou, Lomé…"
  items={cities.map((c) => ({ value: c.id, label: c.name, description: c.country, group: c.country }))}
  onSelect={(item) => setCity(item.value)}
/>`,
    a11y: [
      "Combobox Base UI : flèches pour parcourir, Entrée pour choisir, Échap pour fermer puis vider.",
      "Le premier résultat est mis en avant dès la frappe ; « Aucun résultat » et le chargement sont annoncés.",
      "Avec load, la recherche attend 150 ms et abandonne la requête précédente.",
    ],
    api: [
      { prop: "label", type: "string", text: "Nom accessible du champ." },
      { prop: "items", type: "{ value, label, description?, icon?, group? }[]", text: "Propositions filtrées sur place." },
      { prop: "load", type: "(query, signal) => Promise<AutocompleteItem[]>", text: "Charge les propositions ; remplace items." },
      { prop: "value / onValueChange", type: "string", text: "Le texte du champ." },
      { prop: "onSelect", type: "(item) => void", text: "Une proposition a été choisie." },
      { prop: "emptyText / loadingText / limit", type: "string / string / number", default: "50", text: "Textes d'état et nombre maximal de propositions." },
    ],
  },
  {
    slug: "token-input",
    section: "clavier",
    title: "Champ à jetons",
    lead: "Un champ qui transforme la saisie en jetons : e-mails, étiquettes, personnes. Virgule, Entrée ou collage d'une liste ; suggestions au clavier ; une valeur invalide reste, marquée.",
    usage: `import { TokenInput } from "@/components/dahomey/data/token-input"

<TokenInput
  label="Invités"
  placeholder="nom@domaine.bj"
  suggestions={team.map((p) => ({ value: p.email, label: p.name, description: p.email }))}
  validate={(v) => (/^\\S+@\\S+\\.\\S+$/.test(v) ? null : "Adresse invalide")}
  value={guests}
  onValueChange={setGuests}
/>`,
    a11y: [
      "Le champ est une combobox : flèches dans les suggestions, Entrée ou Tab pour ajouter, Échap pour fermer.",
      "Retour arrière dans un champ vide sélectionne le dernier jeton ; flèches entre jetons ; Retour arrière ou Suppr retire le jeton sélectionné.",
      "Un jeton invalide porte aria-invalid et son message ; ajouts et retraits sont annoncés.",
    ],
    api: [
      { prop: "label", type: "string", text: "Nom accessible du champ." },
      { prop: "value / defaultValue / onValueChange", type: "string[]", text: "Les jetons." },
      { prop: "suggestions", type: "(string | { value, label?, description?, icon? })[]", text: "Propositions filtrées en tapant." },
      { prop: "allowCustom", type: "boolean", default: "true", text: "Accepter une valeur hors suggestions." },
      { prop: "validate / transform", type: "(token) => string | null / (raw) => string", text: "Message d'erreur d'un jeton ; nettoyage avant ajout." },
      { prop: "separators / max", type: "string[] / number", default: '[",", ";"]', text: "Caractères qui terminent un jeton ; nombre maximal." },
      LOCALE,
    ],
  },
];

export const DATA_COUNT = DATA_ITEMS.length;

export const dataHref = (slug: string) => `/donnees/${slug}`;
