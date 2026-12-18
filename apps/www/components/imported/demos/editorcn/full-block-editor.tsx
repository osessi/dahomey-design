"use client";

/**
 * Éditeur par blocs demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FullBlockEditor } from "@/registry/dahomey/editorcn/templates/full-block-editor";
import { searchPeople } from "./people";

const CONTENT = `
<h1 style="text-align: center;">Éditeur par blocs</h1>
<p>Un éditeur par blocs bâti sur <strong>Tiptap</strong>. Tapez <code>/</code> pour ouvrir le menu et insérer un bloc, ou <code>@</code> pour citer quelqu'un comme <span data-type="mention" data-id="1" data-label="Aïcha Bello"></span>. Tirez la poignée à gauche pour déplacer un bloc.</p>
<h2>Mise en forme</h2>
<p>Sélectionnez du texte pour voir le <strong>menu flottant</strong> et ses options de <em>mise en forme</em> : <u>souligné</u>, <s>barré</s>, <code>code en ligne</code>.</p>
<h2>Liste de tâches</h2>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true">Concevoir l'interface du composant</li>
  <li data-type="taskItem" data-checked="true">Construire le menu de commandes</li>
  <li data-type="taskItem" data-checked="false">Ajouter les tableaux</li>
  <li data-type="taskItem" data-checked="false">Rédiger la documentation</li>
</ul>
<h2>Tableau</h2>
<table>
  <thead><tr><th>Fonction</th><th>État</th><th>Priorité</th></tr></thead>
  <tbody>
    <tr><td>Menu flottant</td><td>Fait</td><td>Haute</td></tr>
    <tr><td>Poignées</td><td>Fait</td><td>Haute</td></tr>
    <tr><td>Tableaux</td><td>En cours</td><td>Moyenne</td></tr>
  </tbody>
</table>
<h2>Encadré</h2>
<div data-type="callout" data-variant="info"><p>Tapez <code>/callout</code> pour insérer un encadré, ou <code>&gt; [!WARNING]</code> suivi d'une espace. Cliquez l'icône pour passer d'info à astuce, avertissement, danger ou note.</p></div>
<h2>Citation</h2>
<blockquote><p>Chaque bloc se déplace, se modifie ou se supprime indépendamment des autres.</p></blockquote>
`.trim();

export default function Demo() {
  return (
    <div className="h-[760px] w-full overflow-y-auto">
      <FullBlockEditor className="mx-auto w-full max-w-3xl text-foreground [&_.ProseMirror]:text-[15px]" content={CONTENT} markdownFilename="document.md" placeholder="Tapez / pour insérer un bloc…" searchUsers={searchPeople} />
    </div>
  );
}
