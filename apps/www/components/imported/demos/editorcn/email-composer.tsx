"use client";

/**
 * Rédaction d'e-mail demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EmailComposer } from "@/registry/dahomey/editorcn/templates/email-composer";
import { text } from "./people";

const CONTENT = {
  content: [
    { content: [text("Bonjour Aïcha,")], type: "paragraph" },
    { content: [text("Merci d'avoir essayé l'éditeur. Votre essai comprend "), text("tous les modèles", "bold"), text(" ; voici par quoi commencer :")], type: "paragraph" },
    { content: ["Installer la zone de commentaires", "Ajouter une barre d'outils", "Partager un brouillon"].map((item) => ({ content: [{ content: [text(item)], type: "paragraph" }], type: "listItem" })), type: "bulletList" },
    { content: [text("Bien à vous, Fifamè")], type: "paragraph" },
  ],
  type: "doc",
};

export default function Demo() {
  return <EmailComposer className="mx-auto w-full max-w-2xl" initialContent={CONTENT} initialSubject="Votre essai de l'éditeur" initialTo="aicha.bello@example.com" onSend={() => {}} />;
}
