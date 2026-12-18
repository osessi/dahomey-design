# DavinciUI import

Source: https://www.davinciui.com (https://raw.githubusercontent.com/sorkhademanthan/davinciui/e23a2a1cf864afa6e259ab5c677312ecd7c1d519/apps/web/public/r/registry.json). Licence: MIT, Copyright (c) 2026 Manthan Sorkhade.

| | count |
| --- | --- |
| items in the source registry | 167 |
| imported | 18 |
| flagged for review | 10 |
| excluded | 149 |

## Categories

- Texte: 1
- Boutons: 1
- Effets: 2
- Écrans de préchargement: 7
- Galeries d'images: 6
- Verre: 1

## Notes

- Read from the repository https://github.com/sorkhademanthan/davinciui at commit e23a2a1cf864afa6e259ab5c677312ecd7c1d519: the registry index (apps/web/public/r/registry.json), the component metadata (apps/web/registry/index.ts, titles and categories only) and the files of the curated items.
- Second pass (8 Dec 2026): « Premium Components » items curated one by one (the repository is MIT throughout). The primitives (Actions, Forms, Feedback, Navigation, Overlays, Data Display, Layout) duplicate Dahomey's own components.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- davinci-3d-flow-gallery: canvas colours
- davinci-cms-media-bento: gradient
- davinci-crumpled-paper-reveal: gradient, canvas colours
- davinci-geometric-trail-cursor: canvas colours
- davinci-glass-scene-dock: glass
- davinci-lens-drift-grid: gradient, canvas colours
- davinci-pixel-preloader: canvas colours
- davinci-pixel-wipe-carousel: canvas colours
- davinci-cinematic-panel-preloader: gradient
- davinci-text-video-mask: canvas colours

## Excluded

- primitive d'interface : doublon d'un composant Dahomey (59): accordion, alert, alert-dialog, aspect-ratio, attachment, avatar, badge, breadcrumb, bubble, button, button-group, calendar, card, carousel, chart, checkbox, collapsible, combobox, context-menu, date-picker, dialog, drawer, dropdown-menu, empty, field, form, hover-card, input, input-group, input-otp, item, label, link, marker, menubar, message, message-scroller, native-select, navigation-menu, pagination, popover, progress, questionnaire, radio, scroll-area, select, separator, sheet, sidebar, skeleton, slider, spinner, switch, tabs, textarea, toast, toggle, toggle-group, tooltip
- demande un fichier de musique (aucun fourni sous licence libre) ; flou en arrière-plan (1): ambient-audio-toggle
- effet interdit : copie floutée plein cadre derrière la bande (verre) (1): ambient-strip
- doublon de l'animation Dahomey « Animated number » (1): animated-metric
- masqué sur davinciui.com (liste HIDDEN_COMPONENT_SLUGS du dépôt) (8): animated-pill-button, burn-plus, hover-transition, liquid-reveal-button, services-showcase, team-slide-reveal, text-reveal, vertical-image-marquee
- doublon d'avara/curved-carousel et avara/gallery (médias en éventail sur un arc) (1): arc-carousel
- doublon de reactframe/cylinder-gallery (cartes à l'intérieur d'un cylindre) (1): arcwave-carousel
- doublon des fenêtres de connexion (registre seulement, non publié) (1): auth-modal
- effet interdit : faisceau lumineux sur le contour (registre seulement) (1): border-beam
- doublon de glint/glyph-storm (champ de glyphes monospace qui mutent) (1): character-field
- effet interdit : traînées RVB lumineuses (halo) (1): chromatic-cursor
- doublon du carrousel à mise au point importé ici (focus-carousel : une carte nette, les voisines floutées) (1): cinematic-card-carousel
- doublon de l'animation Dahomey « Custom cursor » et smoothui/cursor-follow (1): circle-cursor
- doublon d'avara/gallery (panneaux courbes en orbite) ; dégradés de scène (1): circular-gallery
- doublon de la palette de commandes Dahomey (registre seulement) (1): command-menu
- doublon du mur d'images en lentille importé ici (lens-drift-grid : même mur bombé au glisser) (1): curve-wall
- scène épinglée sur le défilement de la fenêtre (démo en iframe pleine page) ; polices et images du site (1): curved-inline-type
- doublon d'avara/carousel-3d (carrousel en profondeur) ; voisines floutées (1): depth-carousel-3d
- doublon de glint/goo-chaser et devl/liquid-cursor (goutte qui suit le pointeur en s'étirant) (1): elastic-blob-cursor
- effet interdit : éclair violet incandescent (halo) (1): electric-vijdi-cursor
- doublon de l'animation Dahomey « Decode text » et helpmarq/text-decrypt (1): encrypted-text
- doublon de smoothui/page-preloader (1): fill-preloader
- doublon de cojeev/particle-text (texte en particules qui fuient le pointeur) (1): fluid-particle-text
- doublon de bjork/chromatic-text et bjork/liquid-text (texte liquide à décalage chromatique) (1): glitch-liquid-text
- gsap, réservé à Avara (1): gsap-text
- doublon d'avara/video-accordion (rangée de cartes dont l'active s'élargit) ; fond flouté et portraits (1): hover-cards
- doublon de l'animation Dahomey « Decode text » (registre seulement) (1): hyper-text
- doublon de reactframe/cylinder-gallery (cylindre de tuiles qui tourne) (1): infinite-image-gallery
- effet interdit : fond WebGL en dégradés d'encre (1): ink-flow
- doublon de beui/sound-kit (sons d'interface générés) (1): interaction-sound-kit
- doublon des boutons à flèche au survol (registre seulement) (1): interactive-hover-button
- doublon d'avara/video-accordion (panneaux d'images qui s'élargissent) (1): interactive-media-accordion
- doublon de beui/type-sound (son de frappe) (1): keyboard-command-sounds
- effet interdit : taches floues en dégradé (registre seulement) (1): liquid-blob
- masqué sur davinciui.com et rangé dans « Premium Components » (1): liquid-chrome
- effet interdit : anneau de chrome liquide avec halo ; du métal, pas du verre (1): liquid-chrome-button
- doublon de l'animation Dahomey « Custom cursor » et smoothui/cursor-follow (curseur à ressort) (1): magic-cursor-pro
- doublon de fancy/media-between-text (image qui s'ouvre au milieu d'un titre au survol) (1): media-text-hover
- doublon de gooseui/burger-button (menu qui devient une croix) (1): motion-hamburger
- effet interdit : maillage néon violet (lueur) (1): neon-mesh-bg
- doublon de glint/film-grain (registre seulement) (1): noise-texture
- doublon de glint/film-grain (grain animé en surimpression) (1): noiser
- ajouterait @react-three/fiber pour un seul élément (1): orbit-spiral-gallery
- effet interdit : galaxie de particules lumineuses (registre seulement) (1): particle-galaxy
- effet interdit : lumière violette en dégradé (1): pixel-flow
- ancien nom du « Panneau de cinéma » (cinematic-panel-preloader), même fichier (1): preloader-pro
- ancien nom de glitch-shred-preloader, même fichier (1): preloader-pro-v1
- ancien nom des « Cartes en arc éditoriales » (editorial-card-arc-preloader), même fichier (1): preloader-pro-v4
- ancien nom de l'« Arc de photos masqué » (masked-arc-preloader), même fichier (1): preloader-pro-v5
- ancien nom d'editorial-curtain-preloader, même fichier (1): premium-preloader
- effet interdit : décalages rouge et cyan en ombres colorées pendant le glitch, qui sont tout l'effet (1): glitch-shred-preloader
- écran de chargement plein écran ; ajouterait gsap ; logotype DAVINCIUI (1): editorial-curtain-preloader
- carrousel d'équipe qui demande des portraits ; Dahomey n'a pas de portraits libres (les images du site ne sont pas sous licence précisée) (1): profile-carousel
- effet interdit : halo pulsé (registre seulement) (1): pulsating-button
- doublon de knowns/fan-stack et glint/photo-fan (cartes en éventail) (1): radial-fan-deck
- doublon de glint/letter-rise (lettres révélées au défilement) ; ajouterait gsap (1): random-text-reveal
- doublon de helpmarq/text-slot-rotate et beui/digit-swap (colonnes de caractères qui roulent) (1): rolling-text
- séquence pilotée par le défilement de la fenêtre (démo en iframe pleine page) ; ombre portée (1): scroll-reveal-image
- scène épinglée sur le défilement de la fenêtre (100vh) : ne fonctionne ni dans un aperçu ni dans un cadre ; palette de cinq couleurs vives (1): scroll-timeline
- doublon de beui/range-slider-inline (curseur à libellé intégré) (registre seulement) (1): scrub-input
- effet interdit : dégradés de couleur animés dans les lettres (1): shader-text
- effet interdit : quatre copies colorées en profondeur derrière le texte (1): shake-text
- doublon des boutons à reflet (registre seulement) ; reflet qui balaie (1): shimmer-button
- effet interdit : lueurs et reflets en dégradé (registre seulement) (1): showcase-card
- effet interdit : rubans d'aurore en dégradé et reflets nacrés (1): silk-aurora
- effet interdit : fond en dégradé décoratif (1): soft-fluid-gradient
- effet interdit : plis d'aurore et halos (1): spectra-noise
- doublon de glint/helix-cards (hélice verticale d'images) (1): spiral-media-gallery
- effet interdit : projecteur lumineux qui suit le pointeur (registre seulement) (1): spotlight-card
- doublon d'avara/sticky-scroll-stack et avara/scroll-stack (panneaux empilés au défilement) (1): stacked-scroll-gallery
- doublon d'avara/curved-carousel (cartes qui grandissent et se courbent au glisser) ; repères en dégradé (1): streamline-carousel
- effet interdit : rayons depuis une lueur centrale (1): sunlight-effect
- doublon des bandeaux de témoignages (registre seulement) (1): testimonial-marquee
- doublon des apparitions de texte (registre seulement) (1): text-animate
- doublon de hairline/text-morph et glint/morph-text (1): text-morph
- effet interdit : tubes néon lumineux avec bloom (1): tubes-cursor
- feuille de style de prose : doublon des styles de typographie Dahomey (registre seulement) (1): typeset
- qualité : carte générique à couleurs codées en dur et coche en caractère ; doublon de r-progression (1): upload-sound-status
- doublon du composant Dahomey « Audio recorder » et helpmarq/voice-recorder-meter (1): voice-recorder
- doublon des chargements à barres d'atomloader (barcode-equalizer-bounce) (1): wave-bars-loader
- doublon d'avara/curved-carousel (ruban de médias en courbe) (1): wavy-flow-carousel
- effet interdit : héros en dégradé (registre seulement) (1): gradient-hero-01
- absent du site (registre seulement) et non publié ; ombres portées (1): pricing-01
- absent du site (registre seulement) et non publié ; dégradés et ombres (1): pricing-02

