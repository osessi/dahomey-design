/*
 * The signature family: every item, its family, its files and its page content.
 * One source for the registry (scripts/sign-sync.mjs writes registry-sign.json from it),
 * the /signature catalogue, the item pages, the sidebar count and the sitemap.
 * Pure data: Node reads this file directly, so no imports and no path aliases.
 */

export const SIGN_FAMILIES = ["signature", "documents", "emargement", "verification"] as const;
export type SignFamily = (typeof SIGN_FAMILIES)[number];

export const SIGN_FAMILY_LABELS: Record<SignFamily, string> = {
  signature: "Signature",
  documents: "Documents",
  emargement: "Émargement",
  verification: "Vérification",
};

export type SignProp = { prop: string; type: string; default?: string; text: string };

export type SignItem = {
  /** Registry name, page slug and demo file name. */
  slug: string;
  title: string;
  registryTitle: string;
  /** Catalogue family; the shared core has none. */
  family: SignFamily | null;
  summary: string;
  lead: string;
  description: string;
  /** Files under registry/dahomey/ui/sign/. */
  files: string[];
  /** Other signature items it needs. */
  needs: string[];
  /** Base Dahomey items it needs (registry.json names). */
  uses: string[];
  /** npm packages. */
  dependencies: string[];
  /** npm packages needed only to type-check (installed as devDependencies). */
  devDependencies?: string[];
  tags: string[];
  api: SignProp[];
  a11y: string[];
};

const CORE = "sign-core";

export const SIGN_ITEMS: SignItem[] = [
  {
    slug: CORE,
    title: "Socle signature",
    registryTitle: "Signature core",
    family: null,
    summary: "Modèle des champs, conversion écran ↔ points PDF, icônes, rosette et fenêtre qui se déploie.",
    lead: "Ce que toute la famille partage : les types (champ, destinataire, signature), la conversion entre la page affichée et l'espace PDF (rotation comprise), l'avancement d'un signataire, les couleurs par destinataire, les icônes, la rosette et la fenêtre qui naît de l'élément qui l'ouvre.",
    description:
      "Shared model of the signature family: field, recipient and signature types; mapping between displayed page fractions and PDF user space (crop box offsets and /Rotate 0/90/180/270 included); signing progress (reading order, next required field, completion); recipient colours from the theme; inline icons; the Dahomey rosette; and MorphDialog, a focus-trapped modal that grows out of the element that opened it.",
    files: ["sign-core.ts", "sign-icons.tsx", "field-face.tsx", "morph-dialog.tsx"],
    needs: [],
    uses: [],
    dependencies: ["motion"],
    tags: ["signature", "pdf", "coordinates", "model", "dialog", "morph"],
    api: [
      { prop: "displayToPdf(u, v, page)", type: "{ x, y }", text: "Un point de la page affichée (fractions) en points PDF, rotation et origine de la boîte comprises." },
      { prop: "pdfPlacement(rect, page, corner?)", type: "{ x, y, rotate, width, height }", text: "Où et comment dessiner pour que le contenu paraisse droit à l'écran." },
      { prop: "signingProgress(fields, values, id)", type: "SigningProgress", text: "Champs du destinataire dans l'ordre de lecture, restants, suivant, terminé." },
      { prop: "recipientTone(index)", type: "string", text: "Couleur d'un destinataire, tirée de --primary, --brand-2 et --brand-3." },
      { prop: "MorphDialog", type: "component", text: "Fenêtre modale qui grandit depuis originRef et y retourne ; focus piégé, Échap, défilement bloqué." },
    ],
    a11y: [
      "MorphDialog : role dialog, aria-modal, titre relié, focus piégé, Échap et clic sur le fond ferment, le focus revient à l'élément d'origine.",
      "Sous prefers-reduced-motion, la fenêtre apparaît et disparaît sans déploiement.",
    ],
  },
  {
    slug: "signature-pad",
    title: "Pad de signature",
    registryTitle: "Signature pad",
    family: "signature",
    summary: "Dessiner avec un trait à pression simulée, taper son nom en manuscrit, ou importer une image.",
    lead: "Trois façons de signer : à main levée avec un trait qui s'affine dans la vitesse et s'effile en fin de geste, en tapant son nom dans une écriture manuscrite, ou en important une photo dont le fond blanc disparaît. Annuler, effacer, deux encres, export PNG et SVG vectoriel. Le bouton pilule se déploie en fenêtre et s'y replie.",
    description:
      "Signature pad with three modes: draw (perfect-freehand strokes with real pen pressure or simulated pressure, tapered ends, undo with Ctrl+Z, clear, black or blue ink, minimum ink length), type (the name in a choice of handwriting fonts) and upload (PNG, JPG, WebP or SVG, white background removed, cropped to the ink). Produces a SignatureValue with a cropped PNG, a standalone SVG and, for drawn signatures, vector outlines. SignatureButton is a pill that morphs into the pad's dialog and back; SignatureDialog opens from any element.",
    files: ["signature-export.ts", "signature-pad.tsx"],
    needs: [CORE],
    uses: ["button", "input", "switch", "tabs"],
    dependencies: ["perfect-freehand", "motion"],
    tags: ["signature", "pad", "draw", "handwriting", "canvas", "freehand", "upload", "svg", "png", "morph"],
    api: [
      { prop: "kind", type: '"signature" | "initials"', default: '"signature"', text: "Les initiales ont un cadre plus carré et deux lettres tapées par défaut." },
      { prop: "modes", type: '("draw" | "type" | "upload")[]', default: "les trois", text: "Onglets proposés, dans cet ordre." },
      { prop: "defaultName", type: "string", text: "Préremplit l'onglet Taper." },
      { prop: "fonts", type: "SignatureFont[]", default: "SIGNATURE_FONTS", text: "Écritures manuscrites ; chargez-les (next/font) et renseignez --font-sign-script, --font-sign-pen, --font-sign-hand." },
      { prop: "onAdopt", type: "(value: SignatureValue) => void", text: "Affiche le bouton « Adopter » et reçoit la signature." },
      { prop: "onChange", type: "(value: SignatureValue | null) => void", text: "La signature en cours, après chaque trait ou frappe." },
      { prop: "SignatureButton / SignatureDialog", type: "component", text: "La pilule qui se déploie en fenêtre ; la fenêtre seule, depuis n'importe quel élément (originRef)." },
    ],
    a11y: [
      "Le dessin n'est pas faisable au clavier : l'onglet Taper l'est, et la zone de dessin le dit dans son nom accessible.",
      "Onglets au clavier (flèches), encre en groupe radio, Ctrl+Z annule le dernier trait.",
      "Erreurs d'import annoncées (role alert).",
    ],
  },
  {
    slug: "signing-flow",
    title: "Parcours de signature",
    registryTitle: "Signing flow",
    family: "signature",
    summary: "Le signataire est guidé de champ en champ ; Terminer ne s'active qu'une fois tout rempli.",
    lead: "Le côté destinataire : le document avec ses champs à lui, un repère qui l'emmène au champ suivant, le compte de ce qui reste et un bouton Terminer qui ne s'éveille qu'une fois tous les champs obligatoires remplis. La première signature ouvre le pad, qui naît du champ ; ensuite, un clic suffit.",
    description:
      "Recipient-side signing: the PDF with the recipient's fields highlighted in their colour, other recipients' fields shown read-only, a « next field » guide that scrolls to and flags the next required field, a progress bar and remaining count, and a Finish button enabled only when every required field is filled. Signature and initials open the pad from the field itself, then reuse the adopted signature in one click; dates fill with today's date; text fields type inline; checkboxes toggle.",
    files: ["signing-flow.tsx"],
    needs: [CORE, "pdf-viewer", "signature-pad"],
    uses: ["button"],
    dependencies: ["motion"],
    tags: ["signature", "signing", "flow", "guided", "pdf", "fields", "recipient", "e-signature"],
    api: [
      { prop: "src", type: "string | Uint8Array | ArrayBuffer", text: "Le PDF." },
      { prop: "fields / recipients / recipientId", type: "SignField[] / Recipient[] / string", text: "Tous les champs, tous les destinataires, et qui signe." },
      { prop: "values / onValuesChange", type: "Record<string, FieldValue>", text: "Valeurs des champs (contrôlées)." },
      { prop: "onComplete", type: "(values) => void", text: "Appelé par Terminer, champs obligatoires remplis." },
      { prop: "onDecline", type: "() => void", text: "Affiche « Refuser »." },
    ],
    a11y: [
      "Chaque champ est un bouton (ou une case, ou un champ texte) nommé avec son type et son caractère obligatoire.",
      "« Champ suivant » déplace le focus sur le champ ; l'avancement est annoncé (aria-live) et exposé en progressbar.",
      "Le repère animé s'arrête sous prefers-reduced-motion.",
    ],
  },
  {
    slug: "pdf-viewer",
    title: "Visionneuse PDF",
    registryTitle: "PDF viewer",
    family: "documents",
    summary: "pdf.js chargé à la demande, pages rendues près de l'écran, vignettes et zoom.",
    lead: "Une visionneuse sur pdf.js : la bibliothèque ne se charge que lorsqu'un document s'affiche, les pages ne se rendent qu'à l'approche de l'écran, nettes à tout zoom et toute densité, avec les vignettes sur le côté. Chaque page accepte un calque, où la famille pose ses champs.",
    description:
      "PDF viewer on pdf.js: the library and its worker load lazily, pages render only near the viewport (sharp at any zoom and device pixel ratio, swapped in without a blank frame), a thumbnail rail, zoom steps and fit-to-width, a current-page indicator, and a per-page overlay render prop in CSS pixels. usePdfDocument loads a URL or bytes and reads every page's displayed size and PDF box.",
    files: ["pdf-viewer.tsx"],
    needs: [CORE],
    uses: [],
    dependencies: ["pdfjs-dist"],
    tags: ["pdf", "viewer", "pdfjs", "thumbnails", "zoom", "lazy", "document"],
    api: [
      { prop: "src", type: "string | Uint8Array | ArrayBuffer", text: "URL ou octets ; les octets sont copiés." },
      { prop: "renderOverlay", type: "({ page, width, height, scale }) => ReactNode", text: "Dessine au-dessus de chaque page, en pixels CSS." },
      { prop: "thumbnails", type: "boolean", default: "true", text: "Rail de vignettes, dès 768 px." },
      { prop: "ref", type: "PdfViewerHandle", text: "scrollToPage(i) et scrollToRect(i, rect)." },
      { prop: "workerSrc", type: "string", text: "Emplacement du worker si votre bundler ne résout pas celui par défaut." },
    ],
    a11y: ["Chaque page est un groupe nommé « Page n sur N » ; vignettes en liste de boutons avec aria-current.", "Indicateur de page annoncé, boutons de zoom nommés."],
  },
  {
    slug: "pdf-field-editor",
    title: "Éditeur de champs",
    registryTitle: "PDF field editor",
    family: "documents",
    summary: "Glisser signature, initiales, date, texte ou case sur les pages, redimensionner, attribuer.",
    lead: "On choisit un destinataire, chacun sa couleur, puis on glisse un type de champ sur la page, ou on le choisit et on clique où le poser. Les champs se déplacent et se redimensionnent sans quitter leur page, se dupliquent, changent de destinataire, et tout se fait aussi au clavier.",
    description:
      "Place fields on a PDF: pick a recipient (each with a theme colour), then drag a field type (signature, initials, date, text, checkbox) onto a page, or pick it and click (tap on touch). Fields move and resize with corner handles, stay inside their page, and have a toolbar to reassign, toggle required, duplicate or remove. Keyboard: arrows move, Alt+arrows resize, Shift for bigger steps, Delete removes, Ctrl/Cmd+D duplicates. Positions are stored as page fractions.",
    files: ["pdf-field-editor.tsx"],
    needs: [CORE, "pdf-viewer"],
    uses: [],
    dependencies: [],
    tags: ["pdf", "fields", "drag", "resize", "editor", "signature", "form", "placement"],
    api: [
      { prop: "src", type: "PdfSource", text: "Le PDF." },
      { prop: "recipients", type: "Recipient[]", text: "Les signataires et approbateurs reçoivent des champs." },
      { prop: "fields / onFieldsChange", type: "SignField[]", text: "Champs (contrôlés), positions en fractions de page." },
      { prop: "kinds", type: "FieldKind[]", default: "les cinq", text: "Types proposés dans la palette." },
    ],
    a11y: [
      "Chaque champ est focalisable et nommé (type, destinataire, page) ; flèches, Alt + flèches, Suppr et Ctrl+D au clavier.",
      "Une fois un type choisi dans la palette, Entrée le pose au centre de la page visible.",
      "Ajouts et retraits annoncés (aria-live).",
    ],
  },
  {
    slug: "recipients-editor",
    title: "Destinataires",
    registryTitle: "Recipients editor",
    family: "documents",
    summary: "Nom, e-mail, rôle et ordre de signature, réordonnables à la souris ou au clavier.",
    lead: "Qui reçoit le document, avec quel rôle (signataire, approbateur, lecteur, en copie) et dans quel ordre. Les lignes se réordonnent par leur poignée ou avec les flèches ; avec l'ordre de signature, chacun reçoit le document quand le précédent a signé.",
    description:
      "Recipients editor: name, e-mail and role (signer, approver, viewer, cc) per row, a colour avatar with the signing position, drag to reorder by the handle (Motion Reorder) or move up/down with buttons, add and remove, a sequential signing-order switch, and validation (missing name, invalid or repeated e-mail) shown after each row is first left.",
    files: ["recipients-editor.tsx"],
    needs: [CORE],
    uses: ["button", "switch"],
    dependencies: ["motion"],
    tags: ["recipients", "signers", "order", "roles", "reorder", "drag", "form"],
    api: [
      { prop: "recipients / onChange", type: "Recipient[]", text: "L'ordre du tableau est l'ordre de signature." },
      { prop: "sequential / onSequentialChange", type: "boolean", text: "Ordre de signature ou envoi simultané." },
      { prop: "max", type: "number", default: "12", text: "Nombre maximal de destinataires." },
      { prop: "validateRecipients(list)", type: "Record<id, { name?, email? }>", text: "Les erreurs, utilisables avant l'envoi." },
    ],
    a11y: ["Champs étiquetés, erreurs reliées par aria-describedby.", "Monter et Descendre au clavier, le focus suit la ligne ; déplacements annoncés."],
  },
  {
    slug: "envelope-status",
    title: "Suivi d'envoi",
    registryTitle: "Envelope status",
    family: "documents",
    summary: "Envoyé, consulté, signé, terminé : les étapes, chaque destinataire et l'historique.",
    lead: "Où en est un envoi : son état, les quatre étapes qui se remplissent à mesure, chaque destinataire avec son propre état et l'historique complet. Lit l'enveloppe d'une machine à états fournie, qui refuse ce qui ne peut pas arriver.",
    description:
      "Envelope tracking: a pure state machine (draft → pending → completed, or declined / voided) with per-recipient states (waiting → sent → viewed → signed), sequential or parallel release, viewers who only need to open the document and people in copy who receive it on completion; invalid events throw. EnvelopeStatus shows the state badge, four milestones (sent, viewed, signed, completed) filling in, each recipient with state and time, an optional remind action and the full history.",
    files: ["envelope-machine.ts", "envelope-status.tsx"],
    needs: [CORE],
    uses: [],
    dependencies: ["motion"],
    tags: ["envelope", "status", "timeline", "state machine", "tracking", "history", "signature"],
    api: [
      { prop: "envelope", type: "Envelope", text: "Créée par createEnvelope, avancée par applyEvent." },
      { prop: "applyEvent(env, event)", type: "Envelope", text: "SEND, VIEW, SIGN, DECLINE, VOID ; lève EnvelopeError si l'état le refuse." },
      { prop: "onRemind", type: "(recipientId) => void", text: "Bouton « Relancer » pour ceux qui doivent encore agir." },
      { prop: "compact", type: "boolean", default: "false", text: "Sans l'historique." },
    ],
    a11y: ["Étapes en liste ordonnée, état de chacune donné en texte.", "Historique en liste avec dates lisibles par machine (time)."],
  },
  {
    slug: "pdf-stamp",
    title: "Tamponnage PDF",
    registryTitle: "PDF stamp",
    family: "documents",
    summary: "Écrit les champs dans le PDF, dans le navigateur, et ajoute un certificat.",
    lead: "Inscrit les champs remplis dans le PDF lui-même, sans serveur : signatures dessinées en tracés vectoriels, signatures tapées et importées en images, dates et textes, cases cochées. En option, une page de certificat : qui a signé quoi, quand, et l'empreinte SHA-256 du document d'origine.",
    description:
      "Client-side PDF stamping with pdf-lib: drawn signatures as vector paths, typed and imported ones as PNG images, dates and text in Helvetica fitted to the field, ticks as vector marks, all upright on rotated pages and offset crop boxes. Optionally appends a certificate page (envelope id, completion time, SHA-256 of the original, each recipient's sent, viewed and signed times) and sets document metadata.",
    files: ["stamp-pdf.ts"],
    needs: [CORE],
    uses: [],
    dependencies: ["pdf-lib"],
    tags: ["pdf", "stamp", "pdf-lib", "certificate", "sha-256", "signature", "export"],
    api: [
      { prop: "stampPdf(bytes, fields, values, options?)", type: "Promise<Uint8Array>", text: "Le PDF signé. Les champs vides sont ignorés." },
      { prop: "options.certificate", type: "{ title, envelopeId, entries, completedAt? }", text: "Ajoute la page de certificat." },
      { prop: "sha256Hex(bytes)", type: "Promise<string>", text: "Empreinte d'un fichier (Web Crypto)." },
      { prop: "downloadPdf(bytes, name)", type: "void", text: "Lance le téléchargement." },
    ],
    a11y: ["Fonctions sans interface : le bouton qui les appelle doit annoncer l'export."],
  },
  {
    slug: "attendance-sheet",
    title: "Feuille d'émargement",
    registryTitle: "Attendance sheet",
    family: "emargement",
    summary: "Participants et créneaux, signature par créneau, absences, export PDF.",
    lead: "Les participants d'un côté, une colonne par créneau. Chacun signe sa case (le pad naît de la case) ou est noté absent ; chaque créneau tient son compte, et la feuille entière s'exporte en PDF, signatures comprises.",
    description:
      "Attendance sheet: participants by time slots (morning, afternoon or any), sign per cell through the signature dialog that grows out of the cell, mark absent and undo, per-slot totals with a present/absent bar, optional slot opening rule, a table on wide screens and cards on narrow ones, and a PDF export (pdf-lib, A4 landscape, signatures embedded, totals, paging).",
    files: ["attendance-pdf.ts", "attendance-sheet.tsx"],
    needs: [CORE, "signature-pad"],
    uses: ["button"],
    dependencies: ["pdf-lib", "motion"],
    tags: ["attendance", "emargement", "training", "sessions", "slots", "signature", "pdf", "export"],
    api: [
      { prop: "session", type: "{ title, date, location?, trainer?, reference? }", text: "La séance." },
      { prop: "slots / participants", type: "AttendanceSlot[] / AttendanceParticipant[]", text: "Créneaux et participants." },
      { prop: "marks / onMarksChange", type: "Record<string, AttendanceMark>", text: "Signatures et absences, par markKey(participant, créneau)." },
      { prop: "isSlotOpen", type: "(slot) => boolean", text: "Ouvre ou ferme un créneau à la signature." },
      { prop: "actions", type: "ReactNode", text: "Actions d'en-tête, par exemple une carte QR." },
    ],
    a11y: ["Vrai tableau (en-têtes de lignes et de colonnes) en large, cartes en étroit.", "Boutons nommés par participant et créneau ; chaque signature annoncée."],
  },
  {
    slug: "qr-card",
    title: "Carte QR",
    registryTitle: "QR card",
    family: "emargement",
    summary: "QR code en SVG avec son code court : en grand, SVG, PNG, impression, lien.",
    lead: "Un lien (pour émarger, pour vérifier un document) en QR code dessiné en SVG, modules arrondis et yeux ronds, son code court en chasse fixe pour qui préfère taper, et ce qu'on en fait : l'afficher en grand pour une salle, le télécharger en SVG ou PNG, l'imprimer, copier le lien.",
    description:
      "QR code card: an SVG QR code (rounded modules, rounded finder eyes, quiet zone, dark ink on paper for reliable scanning) from the MIT qrcode encoder, a short code in mono, and actions: show large in a dialog that grows from the code, download SVG or PNG (1024 px), print on its own page, copy the link. qrSvg and qrMatrix are exported.",
    files: ["qr-card.tsx"],
    needs: [CORE],
    uses: [],
    dependencies: ["qrcode"],
    devDependencies: ["@types/qrcode"],
    tags: ["qr", "qr code", "attendance", "verification", "print", "svg", "png"],
    api: [
      { prop: "value", type: "string", text: "Ce que le QR code ouvre." },
      { prop: "title / description / code", type: "string", text: "Titre, texte, code court affiché dessous." },
      { prop: "level", type: '"L" | "M" | "Q" | "H"', default: '"M"', text: "Correction d'erreur ; H résiste à une impression abîmée." },
      { prop: "qrSvg(value, options)", type: "string", text: "Le QR code en SVG autonome." },
    ],
    a11y: ["Le QR code est un bouton « Afficher en grand » ; actions nommées ; copie annoncée."],
  },
  {
    slug: "document-verify",
    title: "Vérification de document",
    registryTitle: "Document verify",
    family: "verification",
    summary: "Code ou QR, puis un verdict tamponné et l'extrait du registre.",
    lead: "La vérification publique d'un document : on tape son code ou on scanne son QR code, et le verdict tombe. Authentique, la rosette se pose comme un tampon et son encre s'étale ; refusé, le sceau tremble une fois, bref et sec. Puis l'extrait du registre, un bloc par information, en capitales et chiffres à chasse fixe pour comparer à l'œil avec le papier.",
    description:
      "Public document check: enter a code (normalised to capitals) or scan the QR code with the camera where BarcodeDetector exists; the verify callback returns valid, pending, revoked or unknown. Valid lands the rosette like a stamp with a spreading ink ring; refused shakes once. Then the registry extract: kind, reference, issue date and one block per field (capitals, or fixed-width figures), grouped by holder and subject.",
    files: ["document-verify.tsx"],
    needs: [CORE],
    uses: ["button"],
    dependencies: ["motion"],
    tags: ["verification", "document", "qr", "authenticity", "certificate", "registry", "public"],
    api: [
      { prop: "verify", type: "(code) => Promise<VerifyResult>", text: "Cherche un code ; « unknown » s'il n'existe pas." },
      { prop: "issuer", type: "string", text: "Émetteur affiché au-dessus." },
      { prop: "scan", type: "boolean", default: "true", text: "Propose la caméra là où le navigateur lit les QR codes." },
      { prop: "parseScan", type: "(raw) => string", text: "Extrait le code d'une URL scannée (?code=… par défaut)." },
    ],
    a11y: ["Verdict dans une région aria-live ; le sceau porte un nom (Valide, Refusé).", "Animations coupées sous prefers-reduced-motion."],
  },
];

/** The components shown in the catalogue (the core is a foundation). */
export const SIGN_COMPONENTS = SIGN_ITEMS.filter((i) => i.family !== null);
export const SIGN_COUNT = SIGN_COMPONENTS.length;
