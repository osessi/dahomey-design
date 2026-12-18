/*
 * The demo assistant: scripted answers played as a real stream would arrive. Each answer
 * is a list of events, serialised as Server-Sent Events, cut into chunks at arbitrary
 * places and read back with `createStreamParser`, the same path a real model stream takes.
 * No network, no model.
 */
import { createStreamParser, type ChatMessage, type SlashCommand, type StreamEvent } from "@/registry/dahomey/ui/ai/ai-core";
import type { Agent } from "@/registry/dahomey/ui/ai/agent-avatar";
import type { ComposerModel } from "@/registry/dahomey/ui/ai/ai-composer";

export const DEMO_COMMANDS: SlashCommand[] = [
  { name: "recherche", label: "Rechercher", description: "Chercher sur le web et citer les sources", keywords: ["web", "sources"] },
  { name: "code", label: "Écrire du code", description: "Un exemple de code commenté", keywords: ["programme", "typescript"] },
  { name: "resume", label: "Résumer", description: "Les composants de cette page en bref", keywords: ["synthèse", "points"] },
];

export const DEMO_MODELS: ComposerModel[] = [
  { id: "rapide", label: "Rapide", description: "Réponses courtes, quasi instantanées", tag: "par défaut" },
  { id: "precis", label: "Précis", description: "Prend le temps de chercher et de citer" },
  { id: "code", label: "Code", description: "Spécialisé dans les exemples de code" },
];

export const DEMO_AGENTS: Agent[] = [
  { id: "ifa", name: "Ifa", role: "Assistant de Dahomey Design", description: "Répond sur les composants, les thèmes et l'installation du registre.", avatar: { type: "orb" }, status: "online", skills: ["recherche", "code", "résumé"], model: "démo", languages: ["fr", "en"] },
  { id: "codeur", name: "Codeur", role: "Revue de code", description: "Relit une fonction, propose des tests, explique une erreur.", avatar: { type: "bot", kind: "cube", eyes: "visor" }, status: "online", skills: ["typescript", "tests", "revue"], model: "démo", languages: ["fr"] },
  { id: "echo", name: "Écho", role: "Assistant vocal", description: "Écoute, transcrit et répond à voix haute.", avatar: { type: "bot", kind: "drone", eyes: "almond" }, status: "busy", skills: ["voix", "transcription"], model: "démo", languages: ["fr", "en"] },
  { id: "senami", name: "Sènami", role: "Ventes", description: "Prépare une relance, résume un échange client.", avatar: { type: "bot", kind: "android", eyes: "almond" }, status: "online", skills: ["relances", "crm"], languages: ["fr"] },
  { id: "dossou", name: "Dossou", role: "Facturation", description: "Explique une facture, retrouve un paiement.", avatar: { type: "bot", kind: "monitor", eyes: "pixel" }, status: "offline", skills: ["factures"], languages: ["fr"] },
];

type Script = { thinking: string[]; tools?: { id: string; name: string; title: string; args: Record<string, unknown>; result: string; ms: number }[]; citations?: Extract<StreamEvent, { type: "citation" }>["citation"][]; text: string };

const RESEARCH: Script = {
  thinking: ["Lecture de la question", "Recherche", "Rédaction"],
  tools: [
    { id: "t1", name: "search_web", title: "Recherche sur le web", args: { query: "royaume du Dahomey Abomey palais royaux" }, result: "2 sources retenues : Wikipédia, UNESCO.", ms: 1100 },
  ],
  citations: [
    { index: 1, title: "Royaume du Dahomey", url: "https://fr.wikipedia.org/wiki/Royaume_du_Dahomey", source: "Wikipédia", snippet: "Royaume d'Afrique de l'Ouest, situé dans le sud de l'actuel Bénin, de 1600 environ à 1894." },
    { index: 2, title: "Palais royaux d'Abomey", url: "https://whc.unesco.org/fr/list/323/", source: "UNESCO", snippet: "Inscrits sur la Liste du patrimoine mondial en 1985." },
  ],
  text: `Le **royaume du Dahomey** s'étendait au sud de l'actuel Bénin, d'environ 1600 à 1894 [1].

### Trois repères

- Sa capitale était **Abomey**, où chaque roi faisait bâtir son propre palais [2].
- Les palais royaux d'Abomey sont inscrits au patrimoine mondial de l'UNESCO depuis *1985* [2].
- Le royaume prend fin en 1894, lors de la conquête française [1].

Le nom de la bibliothèque, Dahomey Design, vient de là.`,
};

const CODE: Script = {
  thinking: ["Lecture de la question", "Rédaction du code"],
  citations: [{ index: 1, title: "AnalyserNode", url: "https://developer.mozilla.org/fr/docs/Web/API/AnalyserNode", source: "MDN", snippet: "Fournit des informations d'analyse en temps réel, dans le domaine temporel et fréquentiel." }],
  text: `Pour mesurer le niveau du micro, on branche le flux sur un \`AnalyserNode\` [1] et on lit l'onde à chaque image :

\`\`\`ts
const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
const ctx = new AudioContext()
const analyser = ctx.createAnalyser()
analyser.fftSize = 1024
ctx.createMediaStreamSource(stream).connect(analyser)

const samples = new Uint8Array(analyser.fftSize)
function level() {
  analyser.getByteTimeDomainData(samples)
  let sum = 0
  for (const s of samples) sum += ((s - 128) / 128) ** 2
  return Math.min(1, Math.sqrt(sum / samples.length) * 3) // 0..1
}
\`\`\`

C'est exactement ce que font \`VoiceInput\` et \`OrbVoice\` sur cette page : **rien n'est envoyé**, tout se passe dans le navigateur.`,
};

const SUMMARY: Script = {
  thinking: ["Lecture de la page", "Rédaction"],
  tools: [{ id: "t1", name: "read_page", title: "Lecture de la page", args: { path: "/ia" }, result: "8 composants en 4 familles.", ms: 700 }],
  text: `Cette page réunit **8 composants** pour les interfaces d'IA et de voix :

1. **Saisie** : le composeur, avec fichiers, dictée, commandes et choix du modèle.
2. **Voix** : la saisie vocale, l'enregistreur WAV et l'orbe qui suit le micro.
3. **Conversation** : le fil de discussion et la messagerie en trois volets.
4. **Agents** : la carte et le sélecteur d'agent, aux visages 3D.

Tous suivent le thème actif, en clair comme en sombre.`,
};

const FALLBACK: Script = {
  thinking: ["Lecture de la question", "Rédaction"],
  text: `Je suis l'assistant de démonstration de cette page : mes réponses sont **écrites à l'avance** et jouées comme un vrai flux, sans modèle ni réseau.

Essaie une commande :

- \`/recherche\` : une réponse avec un outil et des sources citées ;
- \`/code\` : un exemple de code à copier ;
- \`/resume\` : les composants de la page en bref.`,
};

export function scriptFor(text: string, command?: string): Script {
  const t = `${command ?? ""} ${text}`.toLowerCase();
  if (command === "recherche" || /dahomey|abomey|histoire|recherche/.test(t)) return RESEARCH;
  if (command === "code" || /code|micro|audio|wav|analyser/.test(t)) return CODE;
  if (command === "resume" || /résum|resum|composant|page/.test(t)) return SUMMARY;
  return FALLBACK;
}

/** The events of a script, with the pause before each, as a model would send them. */
export function timeline(script: Script): { event: StreamEvent; wait: number }[] {
  const out: { event: StreamEvent; wait: number }[] = [];
  script.thinking.forEach((label, i) => out.push({ event: { type: "thinking", label }, wait: i === 0 ? 250 : 750 }));
  for (const tool of script.tools ?? []) {
    out.push({ event: { type: "tool-start", id: tool.id, name: tool.name, title: tool.title, args: tool.args }, wait: 300 });
    out.push({ event: { type: "tool-end", id: tool.id, result: tool.result }, wait: tool.ms });
  }
  for (const citation of script.citations ?? []) out.push({ event: { type: "citation", citation }, wait: 40 });
  // Words for prose, whole lines inside code fences: as tokens arrive.
  let inCode = false;
  for (const line of script.text.split(/(?<=\n)/)) {
    if (line.trimStart().startsWith("```")) inCode = !inCode;
    if (inCode || line.trimStart().startsWith("```")) {
      out.push({ event: { type: "text", delta: line }, wait: 70 });
      continue;
    }
    for (const token of line.match(/\S+\s*|\s+/g) ?? []) out.push({ event: { type: "text", delta: token }, wait: 52 + Math.round(Math.random() * 30) });
  }
  out.push({ event: { type: "done" }, wait: 120 });
  return out;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(t), resolve()), { once: true });
  });

/**
 * Plays a script: each event is written as an SSE line, the text is cut in uneven chunks,
 * and a stream parser reads it back, as from `fetch(...).body`.
 */
export async function playScript(script: Script, onEvent: (event: StreamEvent) => void, signal: AbortSignal): Promise<void> {
  const parser = createStreamParser();
  for (const { event, wait } of timeline(script)) {
    await sleep(wait, signal);
    if (signal.aborted) return;
    const wire = `data: ${JSON.stringify(event)}\n\n`;
    const cut = 1 + Math.floor(Math.random() * (wire.length - 1));
    for (const e of [...parser.push(wire.slice(0, cut)), ...parser.push(wire.slice(cut))]) onEvent(e);
  }
  for (const e of parser.flush()) onEvent(e);
}

/** A finished conversation to show the thread at rest (times relative to now). */
export function sampleThread(now: number): ChatMessage[] {
  const min = 60_000;
  return [
    { id: "s1", role: "user", content: "Quels sont les grands repères du royaume du Dahomey ?", createdAt: now - 6 * min, command: "recherche" },
    {
      id: "s2",
      role: "assistant",
      content: RESEARCH.text,
      createdAt: now - 6 * min + 4000,
      status: "done",
      model: "démo",
      tools: RESEARCH.tools!.map((t) => ({ id: t.id, name: t.name, title: t.title, args: t.args, status: "done" as const, result: t.result, startedAt: 0, endedAt: t.ms })),
      citations: RESEARCH.citations,
    },
    { id: "s3", role: "user", content: "Et comment mesurer le niveau du micro dans le navigateur ?", createdAt: now - 2 * min, attachments: [{ id: "a1", name: "capture-onde.png", size: 182_400, type: "image/png" }] },
    { id: "s4", role: "assistant", content: CODE.text, createdAt: now - 2 * min + 3000, status: "done", model: "démo", citations: CODE.citations, feedback: "up" },
  ];
}

/** A dictation stand-in: the demo has no speech-to-text service, so it returns a fixed request. */
export async function demoTranscribe(_audio: Blob, signal: AbortSignal): Promise<string> {
  await sleep(650, signal);
  return "Fais une recherche sur le royaume du Dahomey";
}
