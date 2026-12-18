# Fancy Components import

Source: https://www.fancycomponents.dev (https://github.com/danielpetho/fancy/tree/adde0decb77b0e7e12886f9bbdab9eee1660fae5/src/fancy). Licence: MIT, Copyright (c) 2024 Daniel Petho.

| | count |
| --- | --- |
| items in the source registry | 45 |
| imported | 13 |
| flagged for review | 0 |
| excluded | 32 |

## Categories

- Texte: 4
- Effets au survol: 2
- Curseur et filtres: 3
- Blocs interactifs: 4

## Notes

- Read from the repository https://github.com/danielpetho/fancy at commit adde0decb77b0e7e12886f9bbdab9eee1660fae5: each component (src/fancy/components) with the demo the site shows for it (src/fancy/examples) and the hooks they use.
- Not a shadcn registry in the repository: the index is built from the components folder. Components Dahomey already lists elsewhere are left out as duplicates (see fancy.curation.json).

## Flagged for review

None.


## Excluded

- effet interdit : fond en dégradé décoratif (taches de couleur floues) (1): animated-gradient-with-svg
- doublon de cojeev/orbit-images (images en orbite autour d'un contenu) (1): circling-elements
- non publié sur fancycomponents.dev (page commentée dans la navigation du site) (1): element-along-svg-path
- doublon de cojeev/float-layer (mouvement de flottement au repos) (1): float
- doublon de glint/arc-marquee (défilant le long d'une courbe) (1): marquee-along-svg-path
- non publié sur fancycomponents.dev (aucune page ni démo dans le dépôt) (1): simple-carousel
- doublon de cojeev/marquee et de l'animation Dahomey « Marquee » (1): simple-marquee
- doublon d'avara/scroll-stack (cartes empilées au défilement) (1): stacking-cards
- doublon d'aicanvas/cube-carousel (cube photo en 3D) (1): box-carousel
- doublon de smoothui/gooey-filter (filtre SVG gluant) (1): gooey-svg-filter
- doublon de cojeev/image-trail et smoothui/cursor-image-trail (1): image-trail
- doublon de smoothui/parallax-layers (parallaxe pilotée par le pointeur) (1): parallax-floating
- mêmes dépendances que gravity (matter-js, poly-decomp, svg-path-commander, lodash) pour un seul usage (1): cursor-attractor-and-gravity
- dépendances lourdes pour deux éléments (matter-js, poly-decomp, svg-path-commander, lodash) ; la chute physique est déjà couverte par cojeev/falling-text et smoothui/gravity-letters (1): gravity
- doublon de l'animation Dahomey « Animated number » (et Odometer) (1): basic-number-ticker
- doublon de glint/slide-text (lettres qui roulent et sont remplacées au survol) (1): letter-swap-forward-anim
- doublon de glint/slide-text (lettres qui roulent au survol), variante aller-retour (1): letter-swap-pingpong-anim
- doublon de glint/slide-text (lettres qui roulent au survol), ordre aléatoire (1): random-letter-swap-forward-anim
- doublon de glint/slide-text (lettres qui roulent au survol), ordre aléatoire aller-retour (1): random-letter-swap-pingpong-anim
- doublon de smoothui/scramble-hover (1): scramble-hover
- doublon de l'animation Dahomey « Decode text » (1): scramble-in
- doublon d'aicanvas/responsive-letters (lettres qui se déforment à l'approche du curseur) (1): text-cursor-proximity
- doublon de glint/text-highlighter et devl/highlighter (1): text-highlighter
- doublon de glint/word-cycle (mots qui se succèdent en glissant) (1): text-rotate
- doublon de glint/typewriter, knowns/typewriter et smoothui/typewriter-text (1): typewriter
- doublon de glint/hyperlink et cojeev/living-link (soulignements de lien animés) (1): underline-center
- doublon de glint/hyperlink (soulignement qui entre par la gauche et sort par la droite) (1): underline-comes-in-goes-out
- doublon de cojeev/living-link (soulignements directionnels) (1): underline-goes-out-comes-in
- doublon de cojeev/variable-proximity et helpmarq/text-variable-weight (graisse variable pilotée par le curseur ; Geist n'a que l'axe de graisse) (1): variable-font-and-cursor
- doublon de cojeev/variable-proximity et helpmarq/text-variable-weight (graisse variable selon la distance au curseur) (1): variable-font-cursor-proximity
- doublon d'aicanvas/good-vibes (lettres qui prennent du gras au survol) (1): variable-font-hover-by-letter
- doublon d'aicanvas/good-vibes (lettres qui prennent du gras au survol), ordre aléatoire (1): variable-font-hover-by-random-letter

