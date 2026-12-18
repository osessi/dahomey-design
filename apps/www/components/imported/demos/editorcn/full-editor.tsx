"use client";

/**
 * Éditeur de texte complet demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FullEditor } from "@/registry/dahomey/editorcn/templates/full-editor";
import { searchPeople } from "./people";

const CONTENT = `
<h1 style="text-align: center;">Bienvenue dans l'éditeur</h1>
<p>Un éditeur de texte riche bâti sur <strong>Tiptap</strong>. Chaque commande de la barre d'outils est un composant à part : prenez celles qu'il vous faut et composez votre propre barre.</p>
<hr>
<h2>Mise en forme</h2>
<p>La barre applique le <strong>gras</strong>, l'<em>italique</em>, le <u>souligné</u>, le <s>barré</s>, le <mark>surlignage</mark>, H<sub>2</sub>O (indice) et E=mc<sup>2</sup> (exposant). Le <code>code</code> en ligne aussi.</p>
<h2>Titres</h2>
<h3>Titre 3 : une partie</h3>
<p>Six niveaux de titre, de H1 à H6, pour structurer un long document.</p>
<h2>Listes</h2>
<ul>
  <li>Premier point</li>
  <li>Un point avec du <strong>gras</strong> et de l'<em>italique</em></li>
  <li>Un point imbriqué
    <ul>
      <li>Sous-point</li>
      <li>Autre sous-point</li>
    </ul>
  </li>
</ul>
<ol>
  <li>Première étape</li>
  <li>Deuxième étape, avec un <a href="#">lien</a></li>
  <li>Troisième étape</li>
</ol>
<h2>Mentions</h2>
<p>Tapez <code>@</code> pour citer quelqu'un, comme <span data-type="mention" data-id="3" data-label="Nadia Houngbo"></span>. La liste se filtre pendant la frappe.</p>
<h2>Encadrés</h2>
<div data-type="callout" data-variant="tip"><p>Le bouton <strong>encadré</strong> de la barre, ou <code>&gt; [!NOTE]</code> suivi d'une espace, met en valeur une note, une astuce ou un avertissement. Cliquez l'icône pour changer de type.</p></div>
<h2>Citation et code</h2>
<blockquote><p>Une citation bien placée donne du poids au propos. Son filet reprend la couleur des bordures du thème.</p></blockquote>
<pre><code class="language-javascript">function bonjour(nom) {
  return \`Bonjour, \${nom} !\`;
}</code></pre>
<h2>Alignement</h2>
<p style="text-align: left;">Aligné à gauche, le réglage par défaut.</p>
<p style="text-align: center;">Centré, pour un titre ou un encadré.</p>
<p style="text-align: right;">Aligné à droite, pour une légende.</p>
<h2>Tableau</h2>
<p>Les colonnes se redimensionnent en tirant sur leur bord. Survolez le tableau pour voir ses commandes.</p>
<table>
  <thead><tr><th>Extension</th><th>Type</th><th>État</th></tr></thead>
  <tbody>
    <tr><td>Tableau</td><td>Bloc</td><td>Redimensionnable</td></tr>
    <tr><td>Image</td><td>Bloc</td><td>Emplacement</td></tr>
    <tr><td>Surlignage</td><td>Marque</td><td>Actif</td></tr>
  </tbody>
</table>
`.trim();

export default function Demo() {
  return (
    <div className="h-[760px] w-full overflow-y-auto">
      <FullEditor className="w-full [&_.ProseMirror]:text-[15px]" content={CONTENT} markdownFilename="document.md" placeholder="Commencez à écrire…" searchUsers={searchPeople} />
    </div>
  );
}
