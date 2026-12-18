/*
 * The compliance and learning family (« Conformité et formation »): one entry per registry item of
 * registry-compliance-lms.json, with its French copy, its API and its keyboard notes. items.test.ts
 * checks this list against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type ComplianceLmsSection = "conformite" | "formation";

export const COMPLIANCE_LMS_SECTIONS: { id: ComplianceLmsSection; label: string }[] = [
  { id: "conformite", label: "Conformité" },
  { id: "formation", label: "Formation" },
];

export type ComplianceLmsItem = {
  slug: string;
  section: ComplianceLmsSection;
  title: string;
  lead: string;
  /** Where it installs, under components/dahomey/. */
  folder: "compliance" | "lms";
  /** What gets installed besides the item's own files. */
  installs: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
  /** Security notes, shown on the item page when present. */
  security?: string[];
};

const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes et des dates." };
const LABELS: ItemProp = { prop: "labels", type: "Partial<…Labels>", text: "Remplace tout ou partie des textes." };

export const COMPLIANCE_LMS_ITEMS: ComplianceLmsItem[] = [
  {
    slug: "control-list",
    section: "conformite",
    folder: "compliance",
    title: "Liste des contrôles",
    lead: "Les contrôles d'un référentiel (ISO/IEC 27001, SOC 2 ou le tien), rangés par chapitre, avec l'avancement des mesures qui les couvrent. On filtre par état, on cherche, on déplie un contrôle pour changer l'état de ses mesures sur place.",
    installs: "@base-ui/react",
    usage: `import { ControlList } from "@/components/dahomey/compliance/control-list"

<ControlList
  defaultFramework={{
    id: "iso27001", name: "ISO/IEC 27001", version: "2022",
    controls: [{
      id: "c-8-13", ref: "8.13", section: "Mesures technologiques",
      title: "Sauvegarde des informations",
      measures: [
        { id: "m1", name: "Sauvegarde quotidienne chiffrée", state: "implemented", owner: "Koffi" },
        { id: "m2", name: "Test de restauration", state: "not-started" },
      ],
    }],
  }}
  onFrameworkChange={save}
/>`,
    a11y: [
      "Chaque contrôle est un bouton de dépliage (aria-expanded) qui dit son avancement en toutes lettres : « 2 sur 3 mesures en place ».",
      "Le filtre par état est un groupe de boutons radio : les flèches passent d'un état à l'autre.",
      "L'état d'une mesure se change depuis un menu (flèches, Entrée, Échap) ; le changement est annoncé.",
      "Le nombre de contrôles affichés est annoncé quand la recherche ou le filtre change.",
    ],
    api: [
      { prop: "framework / defaultFramework / onFrameworkChange", type: "Framework", text: "{ id, name, version, controls: [{ id, ref, title, description, section, measures: [{ id, name, state, owner, evidence }] }] }, contrôlé ou non." },
      { prop: "readOnly", type: "boolean", default: "false", text: "Montre les états sans permettre de les changer." },
      { prop: "defaultOpen", type: "string[]", text: "Les contrôles dépliés au départ." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "soa-table",
    section: "conformite",
    folder: "compliance",
    title: "Déclaration d'applicabilité",
    lead: "Pour chaque contrôle : s'il s'applique, pourquoi (réglementation, contrat, bonne pratique, analyse de risques), sa maturité et la justification de chaque exclusion. Le tableau dit ce que chaque ligne attend encore avant publication, et s'exporte en CSV.",
    installs: "aucune",
    usage: `import { SoaTable } from "@/components/dahomey/compliance/soa-table"

<SoaTable
  defaultEntries={[
    { id: "a", ref: "5.15", title: "Contrôle d'accès", applicable: true,
      reasons: ["contractual", "risk"], maturity: "managed" },
    { id: "b", ref: "7.4", title: "Surveillance physique", applicable: false,
      reasons: [], maturity: "none", justification: "Aucun local à nous." },
  ]}
  onEntriesChange={save}
/>`,
    a11y: [
      "Un vrai tableau sur les conteneurs larges (légende, en-têtes de colonne et de ligne), des cartes sur les étroits : le même contenu, les mêmes champs.",
      "« Applicable » est un groupe radio Oui / Non par ligne ; les raisons sont des boutons à bascule (aria-pressed).",
      "Une exclusion sans justification marque le champ invalide (aria-invalid) et le dit sur la ligne.",
      "Chaque champ porte la référence de son contrôle dans son nom : « Maturité de 5.15 ».",
    ],
    api: [
      { prop: "entries / defaultEntries / onEntriesChange", type: "SoaEntry[]", text: "{ id, ref, title, section, applicable: boolean | null, reasons, maturity, justification }." },
      { prop: "readOnly", type: "boolean", default: "false", text: "Pour la version publiée." },
      { prop: "onExport", type: "(csv: string) => void", text: "Reçoit le CSV ; sans lui, un fichier est téléchargé." },
      LOCALE,
      LABELS,
    ],
    security: ["L'export CSV neutralise les cellules qu'un tableur prendrait pour une formule (=, +, -, @ en tête).", "Le fichier est construit dans le navigateur : rien n'est envoyé."],
  },
  {
    slug: "trust-center",
    section: "conformite",
    folder: "compliance",
    title: "Centre de confiance",
    lead: "La page publique de sécurité d'une organisation : ses référentiels, ses engagements, ses documents (publics, sur demande ou sous NDA), ses sous-traitants et ses mises à jour. Les demandes d'accès et les abonnements passent par tes fonctions.",
    installs: "@base-ui/react, tabs (Dahomey)",
    usage: `import { TrustCenter } from "@/components/dahomey/compliance/trust-center"

<TrustCenter
  organization={{ name: "Atelier Nokoué", tagline: "Comment nous protégeons vos données." }}
  frameworks={[{ id: "iso", name: "ISO/IEC 27001", status: "certified" }]}
  documents={[{ id: "d1", title: "Certificat", category: "Certificats", access: "request", updated: "2026-03-20" }]}
  onRequestAccess={async ({ email, documents }) => { await fetch("/api/acces", …) }}
  onSubscribe={async (email) => { … }}
/>`,
    a11y: [
      "Les sections sont des onglets : flèches pour passer de l'un à l'autre, le panneau suit.",
      "Chaque document à demander a sa case nommée « Choisir … » ; le nombre choisi est annoncé.",
      "Les fenêtres de demande et d'abonnement gardent le focus, se ferment à Échap et rendent le focus au bouton.",
      "Une adresse invalide est dite (role=alert) et liée au champ.",
    ],
    api: [
      { prop: "organization", type: "{ name, tagline?, website?, mark? }", text: "L'en-tête : nom, phrase, site et les lettres de la marque." },
      { prop: "frameworks", type: "TrustFramework[]", text: "{ id, name, status: certified | in-progress | self-assessed, detail }." },
      { prop: "commitments", type: "TrustCommitment[]", text: "{ id, category, title, text, icon } rangés par catégorie." },
      { prop: "documents", type: "TrustDocument[]", text: "{ id, title, category, access: public | request | nda, updated, href, pages }." },
      { prop: "subprocessors / updates", type: "Subprocessor[] / TrustUpdate[]", text: "Les sous-traitants (cherchables) et le fil des mises à jour." },
      { prop: "onRequestAccess / onSubscribe", type: "(…) => void | Promise<void>", text: "Reçoivent la demande ; rejette la promesse pour garder le formulaire ouvert." },
      LOCALE,
      LABELS,
    ],
    security: ["Le composant n'envoie rien : la demande va à ta fonction.", "Les liens des documents et du site ne passent que s'ils sont en http(s) ou sur le même site."],
  },
  {
    slug: "scorm-player",
    section: "formation",
    folder: "lms",
    title: "Lecteur SCORM",
    lead: "Lit un module SCORM 1.2 ou 2004 dans un cadre isolé, garde les données de l'apprenant, reprend où il s'était arrêté, passe d'un chapitre à l'autre et montre son état. L'enregistrement passe par ta fonction.",
    installs: "aucune",
    usage: `import { ScormPlayer } from "@/components/dahomey/lms/scorm-player"

<ScormPlayer
  title="Hameçonnage : les bons réflexes"
  version="2004"
  scos={[
    { id: "reperer", title: "Repérer", src: "/scorm/hameconnage/sco-1.html" },
    { id: "evaluation", title: "Évaluation", src: "/scorm/hameconnage/sco-3.html" },
  ]}
  data={saved}                                   // reprise
  onCommit={(sco, data) => save(sco, data)}      // enregistrement
  onStatusChange={(sco, s) => s.success === "passed" && unlock()}
/>`,
    a11y: [
      "Le cadre porte le titre du module ; le sommaire est une navigation dont le chapitre courant porte aria-current.",
      "Chaque bouton de la barre a un nom : chapitre précédent, suivant, recommencer, plein écran.",
      "Le changement de chapitre est annoncé ; l'état (en cours, terminé, réussi et score) est écrit, pas seulement coloré.",
      "Le chargement et l'erreur sont des zones d'état ; « Réessayer » relance le module.",
    ],
    api: [
      { prop: "src / scos", type: "string / ScormSco[]", text: "La page de lancement d'un module, ou les chapitres { id, title, src } d'un paquet qui en a plusieurs." },
      { prop: "version", type: "\"1.2\" | \"2004\"", default: "\"2004\"", text: "L'API exposée : window.API ou window.API_1484_11." },
      { prop: "title", type: "string", text: "Le nom du module." },
      { prop: "learner", type: "{ id, name }", text: "Ce que le module lit dans cmi.learner_id et learner_name. Vide par défaut." },
      { prop: "data / onCommit", type: "Record<sco, ScormData> / (sco, data) => void", text: "Les données à reprendre ; et leur enregistrement, à chaque Commit, Terminate, ou peu après une écriture." },
      { prop: "onStatusChange", type: "(sco, status) => void", text: "Achèvement, réussite, score de 0 à 1 et progression." },
      { prop: "network", type: "\"package\" | \"open\"", default: "\"package\"", text: "« package » ne laisse le module charger que depuis son propre dossier." },
      { prop: "showLog", type: "boolean", default: "false", text: "Affiche les échanges du module, pour vérifier un paquet." },
      { prop: "height", type: "number | string", default: "560", text: "La hauteur du cadre." },
      LOCALE,
      LABELS,
    ],
    security: [
      "Le module tourne dans un cadre sandbox=\"allow-scripts allow-forms\" : origine opaque, jamais allow-same-origin. Il ne peut lire ni la page, ni ses cookies, ni son stockage, ni ouvrir de fenêtre, ni naviguer la page ; ses formulaires ne partent nulle part (form-action 'none').",
      "Il parle au lecteur par messages : seuls ceux de son cadre, sur un canal tiré au hasard à chaque lancement, avec des noms d'éléments et des longueurs vérifiés, sont lus.",
      "Une politique de sécurité injectée devant le module ne le laisse charger et appeler que son propre dossier, sans référent : il ne peut rien envoyer ailleurs. Les requêtes du module vers son dossier partent d'une origine opaque : si le paquet en fait, son hébergement doit répondre avec Access-Control-Allow-Origin.",
      "Le lecteur n'envoie rien : les données vont à onCommit.",
    ],
  },
  {
    slug: "lesson-player",
    section: "formation",
    folder: "lms",
    title: "Lecteur de leçons",
    lead: "Un parcours en modules et leçons : vidéo sous-titrée, audio et sa transcription, lecture, PDF, quiz ou ton propre contenu. Une leçon est terminée quand le média a vraiment été lu, quand son temps de lecture est passé onglet visible, ou quand son quiz est réussi.",
    installs: "aucune (quiz est livré avec)",
    usage: `import { LessonPlayer } from "@/components/dahomey/lms/lesson-player"

<LessonPlayer
  sequential
  course={{
    title: "Découvrir Ganvié",
    modules: [{ id: "m1", title: "La cité lacustre", lessons: [
      { id: "l1", kind: "video", title: "Une ville sur l'eau", src: "/ganvie.mp4",
        captions: { src: "/ganvie.vtt", label: "Français", lang: "fr" } },
      { id: "l2", kind: "text", title: "Vivre au rythme du lac", minTime: 60, body: <Article /> },
      { id: "l3", kind: "quiz", title: "Quiz", quiz: { questions, answerKey } },
    ] }],
  }}
  onProgressChange={save}
/>`,
    a11y: [
      "Le sommaire est une navigation ; la leçon ouverte porte aria-current, une leçon verrouillée aria-disabled et dit pourquoi.",
      "En changeant de leçon, le focus va au contenu ; la fin d'une leçon et celle du parcours sont annoncées.",
      "Les vidéos gardent leurs sous-titres (track) et les contrôles du navigateur ; l'audio a sa transcription dépliable.",
      "Le temps de lecture restant est écrit sur le bouton qui attend, pas seulement montré par une barre.",
    ],
    api: [
      { prop: "course", type: "{ title, modules: [{ id, title, lessons }] }", text: "Leçons video, audio, text, pdf, quiz ou custom (render reçoit complete())." },
      { prop: "progress / defaultProgress / onProgressChange", type: "Record<id, \"started\" | \"done\">", text: "L'avancement, contrôlé ou non." },
      { prop: "sequential", type: "boolean", default: "false", text: "N'ouvre une leçon qu'une fois la précédente terminée." },
      { prop: "completeAt", type: "number", default: "0.9", text: "La part d'un média à lire réellement (sans sauter) pour le terminer." },
      { prop: "defaultLesson / onLessonChange", type: "string", text: "La leçon ouverte au départ ; et chaque changement." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "quiz",
    section: "formation",
    folder: "lms",
    title: "Quiz",
    lead: "Une réponse, plusieurs, vrai ou faux, ou une réponse tapée ; la correction après chaque question ou à la fin, un indice, un seuil, des essais comptés et un temps limité. Les bonnes réponses n'arrivent jamais dans la page avant la validation.",
    installs: "aucune",
    usage: `import { Quiz } from "@/components/dahomey/lms/quiz"

// Corrigé dans le navigateur, gardé en mémoire et jamais écrit dans la page avant validation :
<Quiz questions={questions} answerKey={key} passMark={75} attempts={3} />

// Ou corrigé par ton serveur : les réponses ne sont pas dans le navigateur du tout.
<Quiz
  questions={questions}
  grade={(id, answer) => fetch("/api/quiz", { method: "POST", body: JSON.stringify({ id, answer }) }).then((r) => r.json())}
  feedback="end"
  timeLimit={300}
  onComplete={(r) => save(r.percent, r.passed)}
/>`,
    a11y: [
      "Chaque question est un groupe de champs dont la légende est l'énoncé ; les choix sont de vrais boutons radio ou cases à cocher.",
      "En passant à la question suivante, le focus va à l'énoncé ; la correction est annoncée (bonne réponse, ce n'est pas ça).",
      "Après validation, chaque choix dit en toutes lettres s'il était la bonne réponse ou la tienne, au-delà de la couleur.",
      "Le temps restant est un minuteur (role=timer) ; sous prefers-reduced-motion, rien ne bouge.",
    ],
    api: [
      { prop: "questions", type: "QuizQuestion[]", text: "{ id, prompt, kind: single | multiple | boolean | text, choices, points, hint } : sans les réponses." },
      { prop: "answerKey", type: "Record<id, { correct, explanation }>", text: "Corrige dans le navigateur ; jamais rendu avant validation." },
      { prop: "grade", type: "(id, answer) => QuizGrade | Promise", text: "Corrige ailleurs : renvoie { correct, correctIds, explanation }." },
      { prop: "feedback", type: "\"each\" | \"end\"", default: "\"each\"", text: "La correction après chaque question, ou toute à la fin." },
      { prop: "passMark / attempts / timeLimit", type: "number", default: "70 / 0 / —", text: "Le seuil en %, le nombre d'essais (0 : sans limite), le temps en secondes." },
      { prop: "shuffle", type: "boolean | number", default: "false", text: "Mélange les choix ; un nombre fixe l'ordre." },
      { prop: "onComplete", type: "(result) => void", text: "{ percent, earned, total, passed, attempt, answers, grades }." },
      LOCALE,
      LABELS,
    ],
    security: [
      "Avant validation, rien dans la page ne distingue la bonne réponse : ni attribut, ni classe, ni texte.",
      "Avec grade, les réponses restent sur ton serveur ; avec answerKey, elles sont dans le code JavaScript : réserve-le aux quiz d'entraînement.",
    ],
  },
];

export const COMPLIANCE_LMS_COUNT = COMPLIANCE_LMS_ITEMS.length;

export const complianceLmsHref = (slug: string) => `/conformite-formation/${slug}`;
