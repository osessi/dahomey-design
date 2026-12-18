/**
 * Knowns UI demo kit, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Sample content shared by the Knowns demos: faces drawn by DiceBear (Notionists by Zoish, CC0 1.0)
// and the copy a background is shown under.
import type { ReactNode } from "react";
import { renderDicebear } from "@/registry/dahomey/dicebear/avatar";
import notionists from "@/registry/dahomey/dicebear/styles/notionists";
import { useEffect, useState } from "react";
import { createAgentRun, type AgentRun } from "@/registry/dahomey/knowns/lib/run";
import type { Actor, AgentEvent } from "@/registry/dahomey/knowns/lib/types";

// An <img> cannot read the page's CSS variables: soft fixed grounds, written so the importer's colour
// mapping (hex → theme variable) leaves them as they are.
const GROUNDS = { background: ["ead8cb", "dcd8ec", "d2e5dc"].map((hex) => `#${hex}`) };
const faces = new Map<string, string>();

/** A face for a sample person, as an image URL (data: SVG), the same for the same seed. */
export function face(seed: string): string {
  let url = faces.get(seed);
  if (!url) {
    url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderDicebear({ definition: notionists, seed, colors: GROUNDS },`kn-${seed}`))}`;
    faces.set(seed, url);
  }
  return url;
}

/** Dahomey's own renders, for demos that show pictures. */
export const RENDERS = ["/demo-media/render-calabash.webp", "/demo-media/render-djembe.webp", "/demo-media/render-kora.webp", "/demo-media/render-mask.webp", "/demo-media/render-hut.webp"];

/** The copy a background sits behind, as on a landing page. */
export function Stage({ eyebrow = "Arrière-plan", title, lead, children }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="grid h-[520px] w-full place-items-center px-8 text-center">
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">{eyebrow}</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance">{title}</h2>
        {lead ? <p className="mx-auto mt-3 max-w-md text-pretty text-muted-foreground">{lead}</p> : null}
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- a sample agent run, replayed


/** The team of the sample run: you, a lead, three agents and their tools. */
export const TEAM: Actor[] = [
  { id: "vous", type: "human", label: "Vous" },
  { id: "pilote", type: "agent", label: "Pilote", root: true, description: "Découpe la demande et répartit le travail." },
  { id: "recherche", type: "agent", label: "Recherche", description: "Rassemble les sources et les chiffres." },
  { id: "analyse", type: "agent", label: "Analyse", description: "Interroge les données et vérifie les écarts." },
  { id: "redaction", type: "agent", label: "Rédaction", description: "Écrit la note finale dans le ton de l'équipe." },
  { id: "web", type: "tool", label: "Recherche web" },
  { id: "sql", type: "tool", label: "Base SQL" },
  { id: "docs", type: "tool", label: "Documents" },
  { id: "shell", type: "tool", label: "Terminal" },
];

const S = 1000;
/** [seconds after the start, events]: a churn study, from the request to the approval of the note. */
export const SCRIPT: [number, AgentEvent | AgentEvent[]][] = [
  [0, { type: "span.start", id: "s1", from: "vous", to: "pilote", summary: "Pourquoi les clients résilient-ils au 2e mois ?" }],
  [0.6, { type: "task.start", id: "t0", actor: "pilote", title: "Découper la demande" }],
  [1.4, [{ type: "task.end", id: "t0", summary: "3 sous-tâches" }, { type: "span.start", id: "s2", from: "pilote", to: "recherche", summary: "Sources sur la résiliation" }, { type: "task.start", id: "t1", actor: "recherche", title: "Rassembler les sources" }]],
  [2, { type: "span.start", id: "s3", from: "recherche", to: "web", summary: "étude résiliation SaaS mois 2", input: { query: "résiliation SaaS mois 2", limit: 8 } }],
  [3.2, { type: "span.end", id: "s3", output: { results: 8, kept: 3 } }],
  [3.4, { type: "span.start", id: "s4", from: "recherche", to: "docs", summary: "Lire les entretiens clients", input: { folder: "entretiens/2026-11" } }],
  [4.6, [{ type: "span.end", id: "s4", output: { files: 12 } }, { type: "task.end", id: "t1", summary: "3 sources, 12 entretiens", handoffTo: "analyse", handoffItems: [{ id: "src", label: "Sources retenues", kind: "link" }, { id: "notes", label: "Notes d'entretien", kind: "note" }] }, { type: "span.end", id: "s2", summary: "3 sources" }]],
  [4.8, [{ type: "span.start", id: "s5", from: "pilote", to: "analyse", summary: "Croiser avec les données" }, { type: "task.start", id: "t2", actor: "analyse", title: "Croiser avec la facturation" }]],
  [5.4, { type: "span.start", id: "s6", from: "analyse", to: "sql", summary: "select cohorte, mois, résiliations", input: { sql: "select cohorte, mois, count(*) from resiliations group by 1, 2" } }],
  [6.2, { type: "span.end", id: "s6", outcome: "failure", error: "Délai dépassé après 5 s : la table n'a pas d'index sur « mois »." }],
  [6.6, { type: "span.start", id: "s7", from: "analyse", to: "sql", summary: "select … (avec index)", input: { sql: "select cohorte, mois, count(*) from resiliations_idx group by 1, 2" } }],
  [7.8, [{ type: "span.end", id: "s7", output: { rows: 24, pic: "mois 2 : 31 %" } }, { type: "task.end", id: "t2", summary: "Pic au 2e mois : 31 %", handoffTo: "redaction", handoffItems: [{ id: "chiffres", label: "Tableau par cohorte", kind: "data" }] }, { type: "span.end", id: "s5" }]],
  [8, [{ type: "span.start", id: "s8", from: "pilote", to: "redaction", summary: "Écrire la note" }, { type: "task.start", id: "t3", actor: "redaction", title: "Rédiger la note" }]],
  [8.6, { type: "span.start", id: "s9", from: "redaction", to: "docs", summary: "Créer note-resiliation.md", input: { path: "notes/note-resiliation.md" } }],
  [9.8, { type: "span.end", id: "s9", output: { words: 640 } }],
  [10.2, { type: "approval.request", id: "a1", actor: "redaction", title: "Publier la note dans #produit", detail: "La résiliation culmine au 2e mois (31 %), quand la première facture tombe sans relance d'usage." }],
];

/** A run that replays SCRIPT, then starts again after a pause. */
export function useScriptedRun({ until = Infinity, loop = 4 }: { until?: number; loop?: number | false } = {}): AgentRun {
  const [run] = useState(() => createAgentRun());
  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const play = () => {
      run.emit([{ type: "reset" }, ...TEAM.map((actor) => ({ type: "actor" as const, actor }))]);
      const steps = SCRIPT.filter(([t]) => t <= until);
      timers = steps.map(([t, e]) => setTimeout(() => run.emit(e), t * S));
      const end = (steps.at(-1)?.[0] ?? 0) + (loop === false ? 0 : loop);
      if (loop !== false) timers.push(setTimeout(play, end * S));
    };
    play();
    return () => timers.forEach(clearTimeout);
  }, [run, until, loop]);
  return run;
}

// ---------------------------------------------------------------- expenses and people

/** The expense blocks' six categories, in French (same ids and colours as Knowns' defaults). */
export const CATEGORIES = [
  { id: "meals", label: "Repas", color: "var(--primary)", icon: "meals" as const },
  { id: "travel", label: "Voyages", color: "var(--brand-3)", icon: "travel" as const },
  { id: "software", label: "Logiciels", color: "var(--brand-2)", icon: "software" as const },
  { id: "transport", label: "Transport", color: "var(--brand-2)", icon: "transport" as const },
  { id: "office", label: "Bureau", color: "var(--brand-3)", icon: "office" as const },
  { id: "utilities", label: "Charges", color: "var(--primary)", icon: "utilities" as const },
];

/** Sample people of the demos. */
export const PEOPLE = {
  koffi: { name: "Koffi Mensah", handle: "koffi_m" },
  aicha: { name: "Aïcha Bello", handle: "aichab" },
  nadia: { name: "Nadia Houngbo", handle: "nadia.h" },
  yao: { name: "Yao Adjovi", handle: "yaoadj" },
  fatou: { name: "Fatou Diallo", handle: "fatoud" },
  jules: { name: "Jules Agbo", handle: "jagbo" },
};

// ---------------------------------------------------------------- blog posts

/** Sample posts: covers drawn from a hue (Knowns' own generated covers), authors as faces. */
export const POSTS = [
  { id: "p1", title: "Montrer le travail des agents pendant qu'il se fait", excerpt: "Pourquoi nous avons arrêté de cacher l'exécution derrière un indicateur de chargement.", href: "#", author: { name: "Aïcha Bello", avatar: face("Aicha") }, date: "2026-11-04", minutes: 7, tags: ["Agents"], cover: { alt: "", hue: 24 }, featured: true },
  { id: "p2", title: "Des demandes d'accord qu'on lit vraiment", excerpt: "Une phrase, la commande exacte, deux boutons.", href: "#", author: { name: "Koffi Mensah", avatar: face("Koffi") }, date: "2026-10-28", minutes: 5, tags: ["Conception"], cover: { alt: "", hue: 160 } },
  { id: "p3", title: "Lire une trace en trente secondes", excerpt: "Le chemin critique d'abord, le reste en grisé.", href: "#", author: { name: "Nadia Houngbo", avatar: face("Nadia") }, date: "2026-10-15", minutes: 6, tags: ["Traces"], cover: { alt: "", hue: 260 } },
  { id: "p4", title: "Ce que coûte vraiment une fenêtre de contexte", excerpt: "Mesurer, compacter, et savoir quand recommencer.", href: "#", author: { name: "Yao Adjovi", avatar: face("Yao") }, date: "2026-10-02", minutes: 9, tags: ["Agents"], cover: { alt: "", hue: 200 } },
  { id: "p5", title: "Notre guide des états vides", excerpt: "Une scène calme, une phrase, une action.", href: "#", author: { name: "Fatou Diallo", avatar: face("Fatou") }, date: "2026-09-18", minutes: 4, tags: ["Conception"], cover: { alt: "", hue: 40 } },
];
