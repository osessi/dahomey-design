# Crucible import

Source: https://crucibleui.com (https://crucibleui.com/r/registry.json). Licence: MIT, Copyright (c) 2026 Crucible (crucibleui.com).

| | count |
| --- | --- |
| items in the source registry | 118 |
| imported | 18 |
| flagged for review | 11 |
| excluded | 96 |

## Categories

- Sections de site: 4
- Animations de texte: 2
- Champs et interrupteurs: 1
- Boutons: 3
- Cartes: 1
- Navigation: 2
- Défilement: 2
- Chargements: 1
- Effets: 1
- Arrière-plans animés: 1

## Notes

- Index: https://crucibleui.com/r/registry.json, which lists the free items only (meta.tier « free »); licence from https://crucibleui.com/license, read on 2026-12-07; SHA-256 of each item JSON in sources/crucible.provenance.json.
- No Pro item was listed, fetched or read; previews come from the usage example of each free item's docs page (<page>.md).
- Crucible is dark-first: its white ink maps to --foreground, its near-blacks to the surfaces; canvas colours read Dahomey's tokens at run time (kit/canvas-tokens.ts).

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- crucible-annals: gradient
- crucible-casement: gradient, glass
- crucible-conduit: gradient
- crucible-guild: gradient
- crucible-pantograph: gradient
- crucible-parley: gradient
- crucible-ripple: gradient
- crucible-sightline: gradient
- crucible-stencil: gradient, canvas colours
- crucible-swell: canvas colours
- crucible-winnow: canvas colours

## Excluded

- duplicate: texte qui passe du flou au net : Text effect / Blur fade (Dahomey, devl) (1): anneal
- effet interdit : éclairs à lueur et halo de nuage (1): arc
- sprites qui reprennent les envahisseurs d'un jeu d'arcade connu (marque) ; vaisseaux en couleurs fixes (1): arcade
- effet interdit : lettrage néon (lueur) (1): argon
- duplicate: icônes en orbite : Meteor Orbit / Social Orbit (Glint) (1): armature
- verre (réfraction, flou d'arrière-plan, caustiques colorées) : l'effet entier, et les cartes en verre de la sous-section Verre (AI Canvas) le couvrent déjà (1): bevel
- duplicate: squelette de chargement : Skeleton (Smooth UI, Cojeev) (1): billet
- effet interdit : disques de lumière flous (halos) (1): bokeh
- préréglage de thème qui impose sa propre palette (noir et blanc, ombres portées) au lieu des thèmes Dahomey (1): brutal
- duplicate: comparateur avant/après : Before/after (Hairline), Héros avant / après (devl) (1): caliper
- effet interdit : têtes « chauffées à blanc » en lueur additive sur fond quasi noir ; sans lueur ni fond sombre l'effet disparaît (1): cascade
- nouvelle dépendance ogl pour un shader à plaque sombre fixe (ne suit pas le mode clair) ; lignes de balayage lumineuses (1): cathode
- effet interdit : braises à halo additif (1): cinder
- duplicate: texte brouillé puis révélé : Decode text (Dahomey) (1): cipher
- demande gsap, réservé par le propriétaire aux 3 éléments Avara (1): cleave
- nouvelle dépendance ogl ; métaballes chromées à reflets (plaque sombre fixe) (1): coalesce
- duplicate: curseurs nommés sur un contenu : Curseurs de bots sur un document (ReactFrame) (1): cohort
- duplicate: confettis : Confetti (devl) (1): confetti
- duplicate: courbes de niveau : Courbes de niveau (Knowns), Contour Map (Glint) (1): contour
- effet interdit : aurore en dégradés lumineux (1): corona
- effet interdit : maillage de dégradés décoratif (1): draft
- effet interdit : couronne lumineuse (halo) (1): eclipse
- effet interdit : braises lumineuses (1): ember
- duplicate: sélecteur de quantité : steppers (Avara, Smooth UI) (1): escapement
- duplicate: carte inclinable : Tilt Card (Smooth UI), Cartes à parallaxe (Knowns) (1): facet
- duplicate: états vides : État vide (vip/ui, Andromeda, Calm UI) (1): fallow
- effet interdit : bordure en dégradé conique lumineux (l'effet entier) (1): filament
- nouvelle dépendance ogl pour un seul shader à plaque sombre fixe qui ne suit pas le mode clair (proposé au propriétaire) (1): filings
- effet interdit : points lumineux à halo (1): fireflies
- duplicate: neige en pixels : Bit Flurry (Glint) (1): flurry
- duplicate: indicateurs de chargement circulaires : Spinner (Andromeda, Smooth UI, AtomLoader) (1): flywheel
- duplicate: questions fréquentes : FAQ (Smooth UI, Calm UI, Watermelon) (1): fold
- duplicate: texte glitch : Glitch (SpaceUI) (1): fracture
- duplicate: bandeau de logos défilant : Marquee (Dahomey, Cojeev) (1): frieze
- effet interdit : bordure en dégradé argent-bleu-violet (l'effet entier) (1): galvanize
- duplicate: jauge radiale : Jauge circulaire (Andromeda) (1): gauge
- effet interdit : reflet métallique champagne (doré) (1): gild
- duplicate: feuille du bas : Drawer (Glint) (1): hatch
- duplicate: flou progressif : Progressive Blur (Smooth UI), Edge Fog (Glint) (1): haze
- duplicate: zone de dépôt de fichiers : File upload (Hairline) (1): hopper
- duplicate: traînée d'images au curseur : Cursor Image Trail (Smooth UI) (1): imprint
- duplicate: grille bento : Bento Grid (Glint) (1): ingot-grid
- effet interdit : projecteur lumineux qui suit le curseur (halo) (1): kindle
- effet interdit : curseur projecteur qui assombrit la page (halo) (1): lantern
- duplicate: grille de points réactive : Grille de points réactive (AI Canvas), Projecteur sur grille de points (Knowns) (1): latticework
- duplicate: carte d'indicateur : KPI tile / Metric card (Dahomey) (1): ledger
- duplicate: barre de navigation flottante : Floating Navbar (Smooth UI), navbar-04 (Calm UI) (1): lodestar
- duplicate: loupe : Photo à loupe liquide (ReactFrame), Visionneuse produit (Avara) (1): loupe
- effet interdit : lames sur dégradé bois de rose et indigo (1): louver
- duplicate: annuaire d'intégrations : Catalogue d'intégrations (devl), Section des intégrations (karaUI) (1): manifold
- effet interdit : la lueur de la perle est l'effet ; sans elle, une simple barre de progression de lecture (déjà présente) (1): meniscus
- effet interdit : ciel en dégradés et soleil doré à halo ; aplati, le diorama ne se lit plus (1): meridian
- préréglage de thème qui impose sa propre palette au lieu des thèmes Dahomey (1): mono
- duplicate: réponse en flux : Streaming text (Dahomey) (1): murmur
- harnais des shaders ogl, sans élément gardé qui en dépende (1): ogl-canvas
- duplicate: code à usage unique : Input OTP (Glint, vip/ui) (1): passcode
- préréglage de thème qui impose sa propre palette pastel au lieu des thèmes Dahomey (1): pastel
- effet interdit : écran cathodique à texte lumineux (lueur) (1): phosphor
- duplicate: infobulle et aperçu au survol : Tooltip (Dahomey) (1): placard
- effet interdit : plasma en dégradés de couleurs (1): plasma
- duplicate: graisse variable sous le curseur : Variable Proximity (Cojeev), Vague de graisse (BJORK) (1): press
- duplicate: contrôle segmenté : contrôles segmentés (Dahomey, devl) (1): quorum
- duplicate: jauge de contexte : Ai Context Meter (Smooth UI), Jauge de quota (vip/ui) (1): quota
- duplicate: maintenir pour confirmer : Hold action (Glint/Hairline) (1): ratchet
- duplicate: mot qui se transforme : Text morph (Glint), Mot qui se transforme (BJORK) (1): recast
- duplicate: carte d'appel d'outil : Tool call (vip/ui, Knowns, Smooth UI) (1): relay
- effet interdit : grille néon magenta et soleil en dégradé (1): retro-forge
- duplicate: page de réglages : Réglages du profil (vip/ui), Page de réglages (BJORK) (1): rigging
- duplicate: champ d'étiquettes : Tag input (Dahomey) (1): roster
- demande gsap, réservé par le propriétaire aux 3 éléments Avara ; faisceau en dégradé blanc-bleu-violet (1): runnel
- effet interdit : tissu en dégradés et reflet satiné (1): sateen
- duplicate: mini-courbe : Sparkline (Dahomey) (1): scriber
- duplicate: barres de disponibilité : Page d'état des services (vip/ui), Frise d'états (BJORK) (1): semaphore
- duplicate: reflet qui balaie un bouton : Shimmer Sweep (Smooth UI) (1): sheen
- duplicate: cartes empilées au défilement : Cartes empilées au défilement (Avara) (1): shingle
- duplicate: barre de filtres : Filter bar (Dahomey), constructeurs de filtres (devl) (1): sift
- duplicate: grain de film : Film Grain (Glint) (1): slag
- effet interdit : perle de lumière qui suit le curseur (lueur) (1): slipstream
- duplicate: saisie de consigne : AI composer (Dahomey), Ai Prompt Input (Smooth UI) (1): sluice
- effet interdit : balayage radar phosphorescent (lueur) (1): sonar
- duplicate: gerbe d'étincelles : Click Spark (Cojeev) (1): sparks
- nouvelle dépendance ogl pour un shader de tramage à plaque sombre fixe (proposé au propriétaire) (1): stipple
- nouvelle dépendance ogl ; fils argentés lumineux sur plaque sombre fixe (1): strand
- duplicate: frise qui se trace au défilement : Frise qui apparaît au défilement (Avara) (1): stratum
- duplicate: apparition au défilement : Fade in / Blur fade (Dahomey) (1): surface
- duplicate: terminal qui rejoue une session : Terminal (devl), Mac Terminal (Smooth UI) (1): telegraph
- duplicate: glisser pour confirmer : Slide to send (Hairline) (1): throw
- duplicate: sélecteur à tambour : Drum Picker (Glint) (1): tumbler
- nouvelle dépendance ogl ; voile noir à crêtes lumineuses (plaque sombre fixe) (1): umbra
- crochet des shaders WebGL, sans élément gardé qui en dépende (1): use-dpr-cap
- effet interdit et thème imposé : néons magenta et cyan synthwave (1): vice
- effet interdit : bordure électrique lumineuse (l'effet entier) (1): voltaic
- effet interdit : traînées d'étoiles lumineuses (1): warp
- effet interdit : faisceau lumineux qui parcourt la bordure (l'effet entier) (1): weld
- duplicate: carte de connexion multi-parcours : connexion et inscription (devl, Knowns, vip/ui) (1): wicket
- duplicate: fil d'activité : Activity feed (Knowns, Cojeev) (1): wire

