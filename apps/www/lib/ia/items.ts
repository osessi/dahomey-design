/*
 * The AI and voice family (« IA et voix »): one entry per registry item of registry-ai.json,
 * with its French copy, its API and its keyboard notes. items.test.ts checks this list
 * against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type IaSection = "saisie" | "voix" | "conversation" | "agents";

export const IA_SECTIONS: { id: IaSection; label: string }[] = [
  { id: "saisie", label: "Saisie" },
  { id: "voix", label: "Voix" },
  { id: "conversation", label: "Conversation" },
  { id: "agents", label: "Agents" },
];

export type IaItem = {
  slug: string;
  section: IaSection;
  title: string;
  lead: string;
  /** What gets installed besides the item's own files. */
  installs: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const AGENT_TYPE: ItemProp = {
  prop: "agent",
  type: "Agent",
  text: "{ id, name, role, description?, avatar: { type: \"orb\" } | { type: \"bot\", kind, eyes?, accessory? }, status?, skills?, model?, languages? }.",
};

export const IA_ITEMS: IaItem[] = [
  {
    slug: "ai-composer",
    section: "saisie",
    title: "Composeur IA",
    lead: "La zone de saisie d'un assistant : texte qui grandit, fichiers par trombone, glisser-déposer ou collage, dictée avec onde du micro, commandes « / », choix du modèle, Envoyer qui devient Arrêter, liseré d'argent pendant la réponse.",
    installs: "motion, @base-ui/react, le liseré d'argent",
    usage: `import { AiComposer } from "@/components/dahomey/ai/ai-composer"

<AiComposer
  busy={streaming}
  onStop={stop}
  onSend={({ text, files, command, model }) => ask(text, files)}
  commands={[{ name: "resume", label: "Résumer" }]}
  models={[{ id: "rapide", label: "Rapide" }, { id: "precis", label: "Précis" }]}
  onTranscribe={(audio) => transcribe(audio)}
/>`,
    a11y: [
      "Entrée envoie, Maj + Entrée passe à la ligne (ou ⌘/Ctrl + Entrée avec sendMode=\"mod-enter\") ; rien n'est envoyé pendant une composition (IME).",
      "« / » ouvre les commandes : la zone de texte est une combobox (aria-activedescendant), flèches pour choisir, Entrée ou Tab pour valider, Échap pour fermer. Retour arrière au début retire la commande choisie.",
      "Pendant une réponse : Échap ou ⌘/Ctrl + . arrêtent la génération ; le bouton Arrêter a un nom accessible.",
      "Les fichiers refusés (taille, nombre) sont annoncés dans une alerte ; chaque fichier joint a un bouton « Retirer » nommé.",
      "Le menu du modèle est un groupe radio Base UI : flèches, Entrée, Échap ; le modèle actif porte la rosette.",
    ],
    api: [
      { prop: "onSend", type: "({ text, files, command?, model? }) => void", text: "Le message ; le composeur se vide ensuite." },
      { prop: "busy", type: "boolean", default: "false", text: "Une réponse s'écrit : Envoyer devient Arrêter, le bord prend le liseré d'argent." },
      { prop: "onStop", type: "() => void", text: "Arrête la réponse (bouton, Échap, ⌘.)." },
      { prop: "commands", type: "SlashCommand[]", text: "{ name, label, description?, keywords?, shortcut? } : proposées après « / », classées par pertinence (préfixe, mots, lettres dans l'ordre, accents ignorés)." },
      { prop: "models", type: "ComposerModel[]", text: "{ id, label, description?, tag? } : le menu apparaît à partir de deux modèles." },
      { prop: "model / defaultModel / onModelChange", type: "string", text: "Modèle contrôlé ou non." },
      { prop: "picker", type: "ReactNode", text: "Remplace le menu du modèle, par exemple un AgentPicker." },
      { prop: "onTranscribe", type: "(audio: Blob, signal) => Promise<string>", text: "Ta route de transcription. Le bouton micro n'apparaît qu'avec elle ; le texte dicté s'ajoute à la saisie." },
      { prop: "onVoiceStream", type: "(stream | null) => void", text: "Le flux du micro pendant la dictée, pour un OrbVoice." },
      { prop: "accept", type: "string | null", default: "\"\"", text: "Types de fichiers acceptés ; null retire les pièces jointes." },
      { prop: "maxFileSize / maxFiles / maxLength", type: "number", default: "20 Mo · 10 · 8 000", text: "Limites, dites clairement quand elles sont atteintes." },
      { prop: "sendMode", type: "\"enter\" | \"mod-enter\"", default: "\"enter\"", text: "Touche d'envoi." },
    ],
  },
  {
    slug: "voice-input",
    section: "voix",
    title: "Saisie vocale",
    lead: "Appuyer ou maintenir pour parler : l'onde suit le vrai niveau du micro (Web Audio), le temps défile face à la limite, annuler ou valider, puis ta transcription.",
    installs: "motion",
    usage: `import { VoiceInput } from "@/components/dahomey/ai/voice-input"

<VoiceInput
  mode="hold"
  onTranscribe={async (audio) => (await fetch("/api/stt", { method: "POST", body: audio })).text()}
  onText={(text) => setDraft(text)}
/>`,
    a11y: [
      "Le bouton est un interrupteur (aria-pressed) ; en mode maintien, Espace ou Entrée maintenus enregistrent, relâcher arrête.",
      "Chaque changement d'état est annoncé une fois dans une zone live polie : demande d'accès, enregistrement, transcription, erreur. Le chronomètre ne bavarde pas.",
      "Les échecs disent quoi faire : micro refusé, aucun micro, enregistrement trop court, transcription échouée (avec Réessayer).",
      "L'onde est décorative pour les lecteurs d'écran : l'état est dit par le texte.",
    ],
    api: [
      { prop: "mode", type: "\"toggle\" | \"hold\"", default: "\"toggle\"", text: "Appuyer pour démarrer et arrêter, ou parler tant que le bouton est maintenu." },
      { prop: "onTranscribe", type: "(audio: Blob, signal) => Promise<string>", text: "Transforme l'enregistrement en texte ; annulé proprement si on annule." },
      { prop: "onText", type: "(text) => void", text: "Le texte transcrit." },
      { prop: "onAudio", type: "(audio: Blob) => void", text: "L'enregistrement brut (webm/opus ou mp4 selon le navigateur)." },
      { prop: "maxMs / minMs", type: "number", default: "120 000 · 400", text: "Arrêt automatique ; en dessous de minMs, l'enregistrement est ignoré." },
      { prop: "useVoiceInput()", type: "hook", text: "La même machine sans interface : state, stream, meter, start, stop, cancel. VoiceStrip en donne la bande d'enregistrement." },
    ],
  },
  {
    slug: "audio-recorder",
    section: "voix",
    title: "Enregistreur audio",
    lead: "Un mémo vocal sans dépendance : niveaux en direct, pause et reprise, WAV mono 16 bits encodé dans le navigateur, réécoute sur sa propre onde, téléchargement. Rien ne quitte la page.",
    installs: "aucune",
    usage: `import { AudioRecorder } from "@/components/dahomey/ai/audio-recorder"

<AudioRecorder maxMs={120_000} onChange={(rec) => setFile(rec?.file ?? null)} />`,
    a11y: [
      "Tous les contrôles sont des boutons nommés : Enregistrer, Pause, Reprendre, Terminer, Supprimer, Écouter, Télécharger, Refaire.",
      "L'onde de lecture est un curseur (role=slider) : clic ou glisser, flèches gauche et droite par 5 % (Maj : 10 %), Début et Fin ; sa valeur est dite en minutes et secondes.",
      "Début, pause et fin d'enregistrement sont annoncés dans une zone live polie.",
    ],
    api: [
      { prop: "onChange", type: "({ file, durationMs } | null) => void", text: "Le fichier WAV une fois enregistré, null quand il est supprimé." },
      { prop: "maxMs", type: "number", default: "300 000", text: "Arrêt automatique à cette durée." },
      { prop: "fileName", type: "string", default: "enregistrement-<date>", text: "Nom du fichier téléchargé, sans extension." },
      { prop: "encodeWav(samples, rate)", type: "fonction", text: "L'encodeur seul (wav-encoder.ts) : en-tête RIFF de 44 octets, PCM 16 bits mono, échantillons bornés." },
    ],
  },
  {
    slug: "orb-voice",
    section: "voix",
    title: "Orbe vocal",
    lead: "L'orbe d'Ifa comme visage d'un assistant vocal : à l'écoute, son contour suit le niveau réel du micro ; quand il parle, il suit la voix jouée, ou la synthèse vocale du navigateur mot par mot.",
    installs: "l'orbe (three)",
    usage: `import { OrbVoice, useSpeech } from "@/components/dahomey/ai/orb-voice"

const speech = useSpeech("fr-FR")

<OrbVoice
  activity={speech.speaking ? "speaking" : listening ? "listening" : "idle"}
  input={micStream}
  output={speech.level}
  size={160}
  label="Ifa"
/>`,
    a11y: [
      "Décoratif sans label ; avec label, l'orbe est une image nommée. Dis l'état de l'assistant en texte à côté.",
      "Sans WebGL2 ou sous mouvement réduit, l'orbe devient une image fixe : le niveau ne bouge plus, l'état reste lisible par le texte.",
      "useSpeech utilise les voix du navigateur : aucune donnée envoyée à un service par le composant.",
    ],
    api: [
      { prop: "activity", type: "\"idle\" | \"listening\" | \"thinking\" | \"speaking\"", text: "Ce que fait l'assistant." },
      { prop: "input", type: "MediaStream | HTMLMediaElement | () => number", text: "Le micro, suivi pendant listening." },
      { prop: "output", type: "MediaStream | HTMLMediaElement | () => number", text: "La voix de l'assistant : un <audio> de synthèse, un flux, ou useSpeech().level." },
      { prop: "size / label / palette / eyes", type: "OrbProps", text: "Toutes les options de l'orbe." },
      { prop: "useSpeech(lang)", type: "hook", text: "{ supported, speaking, speak(text), cancel(), level() } : synthèse vocale du navigateur et niveau qui pulse à chaque mot." },
    ],
  },
  {
    slug: "chat-thread",
    section: "conversation",
    title: "Fil de discussion",
    lead: "Une conversation avec un assistant : bulles teintées pour la personne, texte libre pour les réponses (Markdown, code coloré à copier, sources citées), appels d'outils à ouvrir, réflexion, mots en flux, avis, horodatage, retour en bas.",
    installs: "motion, @base-ui/react, streaming-text, thinking-indicator",
    usage: `import { ChatThread } from "@/components/dahomey/ai/chat-thread"
import { applyStreamEvent, readStream } from "@/components/dahomey/ai/ai-core"

// Each event of your stream (SSE or NDJSON) updates the answer:
for await (const event of readStream(response.body!)) {
  setAnswer((m) => applyStreamEvent(m, event))
}

<ChatThread
  messages={messages}
  assistant={{ name: "Gbèto" }}
  onFeedback={(id, value) => rate(id, value)}
  onRetry={(id) => regenerate(id)}
  footer={<AiComposer onSend={send} />}
/>`,
    a11y: [
      "Les mots en flux sont cachés aux lecteurs d'écran ; la réponse terminée est lue une fois, en entier, dans une zone live polie.",
      "Chaque appel d'outil est un bouton (aria-expanded) qui ouvre son entrée et son résultat.",
      "Les sources [1] sont des liens nommés « Source 1 : titre » ; une carte d'aperçu s'ouvre au survol et au focus.",
      "Copier, Bonne réponse, Mauvaise réponse (aria-pressed) et Régénérer sont des boutons nommés, visibles au focus.",
      "Les blocs de code défilent au clavier (région focusable) et se copient d'un bouton qui confirme « Copié ».",
      "Heures en <time datetime>, date complète au survol ; séparateurs de jour.",
    ],
    api: [
      { prop: "messages", type: "ChatMessage[]", text: "{ id, role, content, createdAt, status?, thinking?, tools?, citations?, attachments?, command?, feedback?, error?, model? }." },
      { prop: "assistant / user", type: "{ name, avatar? }", text: "Qui répond et qui demande ; l'avatar peut être un Bot3D ou un Orb." },
      { prop: "onFeedback", type: "(id, \"up\" | \"down\" | null) => void", text: "Avis sur une réponse, réversible." },
      { prop: "onRetry", type: "(id) => void", text: "Régénérer, ou Réessayer après une erreur." },
      { prop: "thinkingWords", type: "string[]", default: "Réflexion, Recherche, Rédaction", text: "Mots de l'indicateur quand le message n'en donne pas." },
      { prop: "footer", type: "ReactNode", text: "Sous les messages : ton composeur." },
      { prop: "createStreamParser / applyStreamEvent / readStream", type: "ai-core", text: "Lecture incrémentale de SSE ou NDJSON (coupé n'importe où), réducteur pur du message." },
    ],
  },
  {
    slug: "chat-inbox",
    section: "conversation",
    title: "Messagerie",
    lead: "Une messagerie en trois volets qui suivent leur propre largeur : conversations (recherche, filtres, non lus), fil ouvert, détails en colonne ou en panneau ; sur mobile, la liste et le fil se relaient.",
    installs: "motion, chat-thread",
    usage: `import { ChatInbox } from "@/components/dahomey/ai/chat-inbox"
import { ChatThread } from "@/components/dahomey/ai/chat-thread"

<ChatInbox
  className="h-[640px]"
  conversations={conversations}
  thread={(c) => <ChatThread messages={messagesOf(c.id)} />}
  details={(c) => <ContactCard id={c.id} />}
/>`,
    a11y: [
      "La liste est une navigation : flèches haut et bas (ou J et K), Début et Fin passent d'une conversation à l'autre et l'ouvrent ; la courante porte aria-current.",
      "Les filtres sont des boutons à bascule (aria-pressed) ; la recherche a un nom.",
      "Le bouton Détails dit son état (aria-expanded) ; en largeur moyenne, le panneau se ferme d'un bouton nommé.",
      "Sur mobile, « Retour aux conversations » ramène à la liste.",
    ],
    api: [
      { prop: "conversations", type: "InboxConversation[]", text: "{ id, title, preview, updatedAt, unread?, pinned?, avatar?, subtitle? }." },
      { prop: "value / defaultValue / onValueChange", type: "string", text: "Conversation ouverte, contrôlée ou non." },
      { prop: "thread", type: "(conversation) => ReactNode", text: "Le fil de la conversation ouverte." },
      { prop: "details", type: "(conversation) => ReactNode", text: "Le troisième volet ; absent, deux volets." },
      { prop: "actions", type: "(conversation) => ReactNode", text: "Boutons à droite de l'en-tête du fil." },
      { prop: "title", type: "string", default: "« Conversations »", text: "Titre de la liste." },
    ],
  },
  {
    slug: "agent-card",
    section: "agents",
    title: "Carte d'agent",
    lead: "Un agent IA présenté : son visage 3D vivant (un bot Dahomey ou l'orbe d'Ifa) qui s'éveille à l'approche, rôle, disponibilité, compétences, modèle et langues, actions Discuter et Appeler.",
    installs: "bot-3d, orb (three)",
    usage: `import { AgentCard } from "@/components/dahomey/ai/agent-card"

<AgentCard
  agent={{ id: "gbeto", name: "Gbèto", role: "Agent généraliste", avatar: { type: "orb" }, skills: ["recherche", "résumé"] }}
  selected
  onChat={(agent) => open(agent.id)}
/>`,
    a11y: [
      "La carte est un article nommé par le nom de l'agent ; avec onSelect, ce nom devient un bouton à bascule (aria-pressed) qui couvre la carte.",
      "La disponibilité est écrite en texte, pas seulement en couleur.",
      "L'avatar est décoratif ; sous mouvement réduit, le bot reste une image fixe.",
    ],
    api: [
      AGENT_TYPE,
      { prop: "selected", type: "boolean", text: "Contour de 2 px et badge « Actif » à la rosette." },
      { prop: "onSelect", type: "(agent) => void", text: "Rend la carte entière choisissable." },
      { prop: "onChat / onCall", type: "(agent) => void", text: "Actions Discuter et Appeler ; désactivées hors ligne." },
      { prop: "activity", type: "\"idle\" | \"listening\" | \"thinking\" | \"speaking\"", text: "Force l'état de l'avatar ; par défaut il écoute au survol et au focus." },
    ],
  },
  {
    slug: "agent-picker",
    section: "agents",
    title: "Sélecteur d'agent",
    lead: "Choisir qui répond : un déclencheur avec le visage vivant de l'agent, une recherche, la liste avec disponibilités, et l'agent survolé présenté en grand à côté.",
    installs: "@base-ui/react, bot-3d, orb (three)",
    usage: `import { AgentPicker } from "@/components/dahomey/ai/agent-picker"

<AgentPicker agents={agents} defaultValue="gbeto" onValueChange={(id) => setAgent(id)} />`,
    a11y: [
      "Le champ de recherche est une combobox : flèches pour parcourir, Entrée pour choisir, Échap pour fermer (Base UI Popover rend le focus au déclencheur).",
      "Un agent hors ligne est aria-disabled et ne peut pas être choisi ; l'état est dit en texte.",
      "L'aperçu latéral est décoratif : tout ce qu'il dit est déjà dans la liste.",
    ],
    api: [
      { prop: "agents", type: "Agent[]", text: "Les agents proposés (voir AgentCard)." },
      { prop: "value / defaultValue / onValueChange", type: "string", text: "Agent choisi, contrôlé ou non." },
      { prop: "variant", type: "\"compact\" | \"field\"", default: "\"compact\"", text: "Dans une barre d'outils, ou comme champ de formulaire." },
      { prop: "preview", type: "boolean", default: "true", text: "L'agent en grand à côté de la liste, à partir de 640 px." },
    ],
  },
];

export const IA_COUNT = IA_ITEMS.length;

export const iaHref = (slug: string) => `/ia/${slug}`;
