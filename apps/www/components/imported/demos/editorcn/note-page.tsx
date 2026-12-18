"use client";

/**
 * Page de notes demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NotePage } from "@/registry/dahomey/editorcn/templates/note-page";
import { text } from "./people";

const CONTENT = {
  content: [
    { content: [text("Notes de la réunion de lundi. Tapez "), text("/", "code"), text(" sur une ligne vide pour ajouter un bloc, ou tirez la poignée pour en déplacer un.")], type: "paragraph" },
    { attrs: { level: 2 }, content: [text("Décisions")], type: "heading" },
    { content: ["Livrer le modèle de page de notes cette semaine", "Garder la version gratuite à une page, sans barre latérale"].map((item) => ({ content: [{ content: [text(item)], type: "paragraph" }], type: "listItem" })), type: "bulletList" },
    { attrs: { level: 2 }, content: [text("Prochaines étapes")], type: "heading" },
    {
      content: ([["Rédiger la page de documentation", true], ["Enregistrer une courte démonstration", false], ["L'annoncer dans les nouveautés", false]] as const).map(([item, checked]) => ({ attrs: { checked }, content: [{ content: [text(item)], type: "paragraph" }], type: "taskItem" })),
      type: "taskList",
    },
    { content: [{ content: [text("Livrer petit, puis écouter.", "italic")], type: "paragraph" }], type: "blockquote" },
  ],
  type: "doc",
};

export default function Demo() {
  return <NotePage className="mx-auto w-full max-w-3xl" initialContent={CONTENT} initialTitle="Planification du T4" />;
}
