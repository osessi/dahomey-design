"use client";

/**
 * Éditeur de document demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleDocumentEditor } from "@/registry/dahomey/editorcn/templates/simple-document-editor";
import { PEOPLE } from "./people";

const CONTENT = `
<p>Nous refaisons le premier parcours pour que chaque nouvelle équipe partage son premier document en moins de <mark>deux minutes</mark>. Cette page suit le périmètre, les décisions et les questions ouvertes.</p>
<h2>Objectifs</h2>
<ul>
  <li>Réduire la mise en route de sept étapes à trois</li>
  <li>Inviter les coéquipiers avant le premier document</li>
  <li>Remplacer la page vide par trois modèles de départ</li>
</ul>
<h2>Jalons</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true">Interroger douze équipes parties la première semaine</li>
  <li data-type="taskItem" data-checked="true">Prototyper le parcours en trois étapes</li>
  <li data-type="taskItem" data-checked="false">Tester avec <strong>cinq</strong> nouvelles équipes</li>
  <li data-type="taskItem" data-checked="false">Livrer derrière l'option <code>accueil-v2</code></li>
</ul>
`.trim();

export default function Demo() {
  return (
    <div className="h-[760px] w-full overflow-y-auto">
      <SimpleDocumentEditor className="w-full" collaborators={PEOPLE.slice(0, 3).map((p) => ({ name: p.label, src: p.avatar ?? "" }))} initialContent={CONTENT} initialTitle="Refonte de l'accueil" onShare={async () => {}} />
    </div>
  );
}
