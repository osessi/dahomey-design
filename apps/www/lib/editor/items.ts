/*
 * The editor family (« Éditeur et slides »): one entry per registry item of registry-editor.json,
 * with its French copy, its API and its keyboard notes. items.test.ts checks this list against the
 * registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type EditorSection = "texte" | "slides";

export const EDITOR_SECTIONS: { id: EditorSection; label: string }[] = [
  { id: "texte", label: "Texte et modèles" },
  { id: "slides", label: "Diapositives" },
];

export type EditorItem = {
  slug: string;
  section: EditorSection;
  title: string;
  lead: string;
  /** What gets installed besides the item's own files. */
  installs: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des menus, des étiquettes et des annonces." };
const TIPTAP = "@tiptap/core, @tiptap/react, @tiptap/pm, @tiptap/starter-kit, @tiptap/extension-table, @tiptap/extension-mention, @tiptap/extension-placeholder, @tiptap/suggestion, @floating-ui/dom, lucide-react";

export const EDITOR_ITEMS: EditorItem[] = [
  {
    slug: "rich-editor",
    section: "texte",
    title: "Éditeur riche",
    lead: "Un éditeur de texte sur Tiptap 3 : / ouvre les blocs (titres, listes, citation, tableau, code, séparateur), @ mentionne quelqu'un, une sélection fait paraître la bulle de mise en forme et de lien. Dans un tableau, une barre ajoute et retire lignes et colonnes, fusionne les cellules.",
    installs: TIPTAP,
    usage: `import { RichEditor } from "@/components/dahomey/editor/rich-editor"
import { toSafeHtml, type DocNode } from "@/components/dahomey/editor/editor-core"

const [doc, setDoc] = useState<DocNode>()

<RichEditor
  defaultValue={doc}
  onValueChange={setDoc}
  mentions={[{ id: "u1", label: "Awa Hounsou", hint: "Design" }]}
  showCount
/>

// À l'enregistrement : le JSON, ou un HTML assaini
const html = toSafeHtml(doc)`,
    a11y: [
      "La zone de saisie est un champ multiligne nommé (role textbox, aria-multiline) ; les raccourcis Markdown marchent à la frappe : #, -, 1., >, ```.",
      "Les menus / et @ sont des listes d'options : flèches haut et bas, Entrée ou Tab pour choisir, Échap pour fermer ; le nombre de résultats est annoncé.",
      "La bulle de mise en forme est une barre d'outils : flèches gauche et droite entre les boutons, état enfoncé dit par aria-pressed, raccourcis ⌘B, ⌘I, ⌘U, ⌘E.",
      "Un lien n'accepte que http, https, mailto et tel : une adresse javascript: est refusée et l'erreur est dite.",
      "La barre du tableau nomme chaque action ; celles qui ne s'appliquent pas (fusionner une seule cellule) sont désactivées.",
    ],
    api: [
      { prop: "value / defaultValue / onValueChange", type: "DocNode", text: "Le document en JSON Tiptap, contrôlé ou non." },
      { prop: "mentions", type: "{ id, label, hint? }[]", text: "Les personnes que @ propose ; sans liste, @ reste un caractère." },
      { prop: "commands / hideCommands", type: "SuggestItem[] / string[]", text: "Ajoute des commandes au menu /, ou en retire par leur id (h1, table, code…)." },
      { prop: "extensions / triggers", type: "AnyExtension[] / SuggestTrigger[]", text: "D'autres nœuds Tiptap, et d'autres menus de suggestion sur un caractère." },
      { prop: "editable", type: "boolean", default: "true", text: "Lecture seule quand false : menus et barres disparaissent." },
      { prop: "placeholder / label / showCount", type: "string / string / boolean", text: "Le texte d'invite, le nom accessible, le compte des mots." },
      { prop: "toSafeHtml(doc)", type: "editor-core", text: "Un HTML d'export : textes et attributs échappés, liens filtrés, aucun style ni script venu du document." },
      LOCALE,
    ],
  },
  {
    slug: "template-editor",
    section: "texte",
    title: "Éditeur de modèles",
    lead: "Un modèle de document qu'on remplit avec des données : des variables tapées avec {{, des blocs « Si » qui gardent un passage selon un champ, des boucles « Pour chaque » qui le répètent, des sauts de page. L'aperçu remplit le modèle et signale les champs sans valeur.",
    installs: TIPTAP,
    usage: `import { TemplateEditor } from "@/components/dahomey/editor/template-editor"
import { renderTemplate, toSafeHtml } from "@/components/dahomey/editor/editor-core"

<TemplateEditor
  defaultValue={template}
  onValueChange={setTemplate}
  fields={[
    { path: "client.name", label: "Nom du client", group: "Client" },
    { path: "client.company", label: "Société", group: "Client" },
  ]}
  collections={[
    { path: "lines", label: "Lignes", alias: "line", fields: [{ key: "label", label: "Libellé" }] },
  ]}
  data={sample}
/>

// Côté serveur : le même moteur, borné
const { doc, missing } = renderTemplate(template, data, { maxLoopItems: 200 })
const html = toSafeHtml(doc)`,
    a11y: [
      "{{ ouvre la liste des champs ; dans une boucle, les champs de l'élément répété viennent en premier, avec son numéro.",
      "Chaque bloc a un en-tête de vrais contrôles nommés : le champ testé, l'opérateur, la valeur ; la liste répétée. Un bouton retire le bloc et garde son texte.",
      "⌘ Entrée (Ctrl Entrée) insère un saut de page ; / propose variable, condition, boucle et saut de page.",
      "Le passage du modèle à l'aperçu est un groupe de boutons radio ; le nombre de champs sans valeur est dit à côté.",
      "Le moteur n'exécute jamais de code : un chemin est lu clé par clé (jamais __proto__ ni constructor), les opérateurs viennent d'une liste fixe, les boucles, l'imbrication et la taille sont bornées.",
    ],
    api: [
      { prop: "value / defaultValue / onValueChange", type: "DocNode", text: "Le modèle en JSON Tiptap." },
      { prop: "fields", type: "{ path, label, group? }[]", text: "Les valeurs que le modèle peut écrire, groupées dans le panneau." },
      { prop: "collections", type: "{ path, label, alias, fields }[]", text: "Les listes qu'une boucle répète, et les champs d'un élément." },
      { prop: "data", type: "unknown", text: "Les données de l'aperçu." },
      { prop: "mode / defaultMode / onModeChange", type: "\"edit\" | \"preview\"", default: "\"edit\"", text: "Modèle ou aperçu." },
      { prop: "limits", type: "{ maxLoopItems, maxDepth, maxNodes }", default: "200, 6, 20 000", text: "Les bornes du moteur, au-delà desquelles l'aperçu est coupé et le dit." },
      { prop: "renderTemplate(doc, data, options)", type: "editor-core", text: "Rend un modèle : { doc, missing, truncated }. missing : \"mark\", \"empty\" ou \"raw\"." },
      LOCALE,
    ],
  },
  {
    slug: "slide-layouts",
    section: "slides",
    title: "Mises en page de diapositives",
    lead: "Neuf gabarits 16:9 : couverture, section, points clés, chiffres, citation, comparaison, frise, tableau, conclusion. Chacun est un schéma zod aux champs décrits et bornés, avec ses valeurs par défaut, et un dessin de 1280 × 720 mis à l'échelle de sa boîte.",
    installs: "zod",
    usage: `import { SlideCanvas, layoutDefaults, layoutJsonSchema } from "@/components/dahomey/editor/slide-layouts"

<SlideCanvas
  slide={{ id: "s1", layout: "metrics", data: layoutDefaults("metrics") }}
  index={0}
  total={8}
/>

// Pour un modèle de langage : le JSON Schema d'une mise en page
const schema = layoutJsonSchema("bullets")`,
    a11y: [
      "Une diapositive est du vrai texte (titres, listes, tableau avec ses en-têtes), lu dans l'ordre par les lecteurs d'écran.",
      "Le numéro de page et les filets sont décoratifs (aria-hidden).",
      "Les couleurs viennent du thème (--primary, --brand-2, surfaces) : contrastes tenus en clair comme en sombre.",
    ],
    api: [
      { prop: "SLIDE_LAYOUTS", type: "SlideLayout[]", text: "id, nom, description, schéma zod et composant de chaque gabarit." },
      { prop: "SlideCanvas", type: "{ slide, index?, total?, fit?, onFieldClick? }", text: "Dessine une diapositive ; fit \"width\" (défaut) ou \"contain\" ; onFieldClick reçoit le chemin du texte cliqué." },
      { prop: "layoutDefaults(id)", type: "Record<string, unknown>", text: "Une diapositive complète et valide." },
      { prop: "layoutJsonSchema(id)", type: "JSON Schema", text: "Les champs, leurs descriptions et leurs bornes." },
      { prop: "slideIssues(slide)", type: "Record<string, string>", text: "Les erreurs de validation, par chemin de champ." },
    ],
  },
  {
    slug: "slide-editor",
    section: "slides",
    title: "Éditeur de diapositives",
    lead: "Les diapositives dans une liste qu'on réordonne au glisser ou au clavier, la courante sur un canevas, ses champs dans un formulaire tiré de son schéma. Un clic sur un texte ouvre son champ ; les limites se comptent à la frappe. On ajoute par mise en page, on duplique, on présente.",
    installs: "@dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, @base-ui/react, zod, lucide-react",
    usage: `import { SlideEditor, createSlide } from "@/components/dahomey/editor/slide-editor"

const [slides, setSlides] = useState(() => [createSlide("cover"), createSlide("bullets")])

<SlideEditor title="Revue trimestrielle" slides={slides} onSlidesChange={setSlides} />`,
    a11y: [
      "Chaque miniature est un bouton nommé « Diapositive 3 : titre » ; Entrée l'ouvre, Espace la saisit, les flèches la déplacent, Espace la pose, Échap annule. Chaque étape est dite.",
      "Le formulaire a une étiquette par champ, un compteur de caractères et un message d'erreur relié (aria-describedby) quand la limite est dépassée.",
      "Ajouter, dupliquer et supprimer sont annoncés dans une région polie.",
      "« Présenter » ouvre le mode présentation sur la diapositive courante et y revient en sortant.",
    ],
    api: [
      { prop: "slides / defaultSlides / onSlidesChange", type: "Slide[]", text: "Les diapositives { id, layout, data }, contrôlées ou non." },
      { prop: "title", type: "string", text: "Le nom de la présentation, dans la barre." },
      { prop: "createSlide(layout)", type: "Slide", text: "Une nouvelle diapositive remplie des valeurs par défaut." },
      { prop: "slideTitle(slide)", type: "string", text: "Le titre d'une diapositive, pour une liste ou une annonce." },
      LOCALE,
    ],
  },
  {
    slug: "presentation-mode",
    section: "slides",
    title: "Mode présentation",
    lead: "Les diapositives en plein écran, une à une. Flèches, Espace, Début et Fin pour aller, F pour le plein écran, Échap pour sortir ; un clic à gauche recule, ailleurs avance, un glissé au doigt aussi. Les commandes s'effacent quand la souris se repose.",
    installs: "lucide-react",
    usage: `import { PresentationMode } from "@/components/dahomey/editor/presentation-mode"

<button onClick={() => setOpen(true)}>Présenter</button>
<PresentationMode
  open={open}
  onOpenChange={setOpen}
  count={slides.length}
  renderSlide={(i) => <MySlide slide={slides[i]} />}
  titles={slides.map((s) => s.title)}
/>`,
    a11y: [
      "Une fenêtre modale nommée : le focus y entre à l'ouverture, y reste (Tab boucle sur ses boutons) et revient au bouton d'origine à la sortie.",
      "→ ↓ Espace Page suivante avancent, ← ↑ Page précédente reculent, Début et Fin vont aux extrémités, F bascule le plein écran, Échap quitte, y compris depuis le plein écran du navigateur.",
      "Chaque changement est annoncé : « Diapositive 3 sur 9 : titre ».",
      "Sous prefers-reduced-motion, les diapositives changent sans glisser ni fondre ; les commandes masquées réapparaissent au focus.",
    ],
    api: [
      { prop: "open / onOpenChange", type: "boolean", text: "Ouvert ou non." },
      { prop: "count / renderSlide", type: "number / (index) => ReactNode", text: "Le nombre de diapositives et le dessin de chacune, sur une scène 16:9." },
      { prop: "index / defaultIndex / onIndexChange", type: "number", text: "La diapositive affichée." },
      { prop: "titles", type: "string[]", text: "Les titres lus à chaque changement." },
      { prop: "transition", type: "\"slide\" | \"fade\" | \"none\"", default: "\"slide\"", text: "Le passage d'une diapositive à l'autre." },
      { prop: "fullscreen", type: "boolean", default: "true", text: "Demande le plein écran du navigateur à l'ouverture." },
      LOCALE,
    ],
  },
];

export const EDITOR_COUNT = EDITOR_ITEMS.length;

export const editorHref = (slug: string) => `/editeur/${slug}`;
