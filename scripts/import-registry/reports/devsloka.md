# Devsloka UI import

Source: https://ui.devsloka.in (https://raw.githubusercontent.com/devsloka/ui-devsloka/618711592fa361df29b798eded8aee74a6087cbb/public/r/registry.json). Licence: MIT, Copyright (c) 2025 devsloka.

| | count |
| --- | --- |
| items in the source registry | 103 |
| imported | 54 |
| flagged for review | 5 |
| excluded | 49 |

## Categories

- Mascottes: 1
- Cartes et widgets: 5
- Galeries et carrousels: 2
- Défilement: 3
- Mises en page bento: 1
- Héros: 5
- Fonctionnalités: 4
- Tarifs: 1
- Questions fréquentes: 2
- Contact: 1
- Newsletter: 2
- Équipe: 1
- Témoignages: 2
- Logos clients: 1
- Pieds de page: 4
- Nouveautés: 3
- Blog: 3
- Appels à l’action: 3
- Connexion et inscription: 8
- Pages 404: 2

## Notes

- Read from the repository https://github.com/devsloka/ui-devsloka at commit 618711592fa361df29b798eded8aee74a6087cbb: public/r/<name>.json (identical to src/registry at that commit) and each component's demo file.
- Devsloka UI Pro is announced (paid, « coming soon ») with no code in the repository: nothing of it is read. The 16 hooks are utilities with nothing to show; the templates live in other repositories.
- The Fuzzy Mascot is an illustration: its colours and shading are the source's own; its demo panel follows Dahomey's tokens.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- devsloka-profile-card: gradient, canvas colours
- devsloka-receipt-printer: gradient
- devsloka-dock-gallery: gradient
- devsloka-fuzzy-mascot: gradient
- devsloka-hero-section: gradient

## Excluded

- duplicate: vipui/tour, helpmarq/tour-spotlight (1): tour
- duplicate: animations de mots qui changent (aicanvas, beui) (1): text-effect
- duplicate: onglets de fonctionnalités de calmui, reactframe (1): tabs-switcher
- duplicate: états de succès de watermelon, devl (1): success-result
- duplicate: états vides de calmui, watermelon (1): empty-result
- duplicate: états d’erreur de watermelon, devl (1): error-result
- duplicate: reactframe/dual-range-slider (curseur de plage avec histogramme) (1): range-slider-with-histogram
- duplicate: andromeda/segmented-control et contrôles segmentés de watermelon (1): morphing-nav
- duplicate: fenêtres à onglets de vipui, watermelon (1): morphing-modal
- duplicate: crucible/casement (cartes qui s’ouvrent en fenêtre) (1): morphing-card
- duplicate: devsloka/hover-expand-gallery (même panneau qui s’élargit, importé) (1): expanding-cards
- duplicate: fonds de particules (66 éléments déjà présents) (1): floating-dots
- effet interdit : le dégradé animé est l’élément entier (1): gradient-text
- duplicate: watermelon/radio-group-13, taut/p-radio-group-3 (1): icon-radio
- marques : la démo défile des logos réels (Vercel, GitHub, Figma, React…) (1): logo-cloud-carousel
- duplicate: carrousels de contenu de vipui, calmui (1): content-carousel
- duplicate: calmui/radio-group-05, watermelon/radio-group-4 (1): card-radio
- qualité (3/5) : coins décoratifs génériques, dont une variante lumineuse interdite (1): card-decorator
- effet interdit (bordure en dégradé) et icônes de marques (Figma, Photoshop, Illustrator, VS Code) dans la démo (1): border-gradient-icon
- duplicate: cojeev/multi-select, hairline/multi-select, watermelon/select-34 (1): animated-multi-select
- duplicate: galeries en mosaïque de reactframe, gooseui (1): animated-image-gallery
- marque : composant nommé et dessiné d’après la carte d’annonce Airbnb (1): airbnb-card
- duplicate: cartes de formule de watermelon, calmui, beui (1): pricing-card
- duplicate: avara/product-details, bjork/product-reveal-card (fiche produit) (1): product-card
- nouvelle dépendance embla-carousel-auto-scroll et portraits photographiques de vraies personnes (1): team-carousel
- autopromotion de la source (son registre, sa commande d’installation, « Ask Devsloka ») (1): bento-grid
- rangée de logos de technologies de marque (Vite, Remix, Astro…) et autopromotion de la source (1): showcase-bento
- la démo est faite des captures de produit et de la marque de la source (1): case-study-carousel
- duplicate: atomloader (points pulsés) (1): loader
- nouvelles dépendances @react-three/fiber et @react-three/drei pour un seul globe (1): 3d-background
- duplicate: fonds de particules scintillantes (66 éléments déjà présents) (1): particles-background
- duplicate: devl/confetti-burst et célébrations déjà présentes (1): confetti-background
- effet interdit : taches de couleur floues en dégradé (1): blob-background
- crochet utilitaire sans rendu (rien à montrer) (16): use-animation, use-clipboard, use-dark-mode, use-date-formatter, use-debounce, use-device-detection, use-fetch, use-form, use-hover, use-key-press, use-local-storage, use-on-click-outside, use-online-status, use-previous, use-scroll-position, use-window-size

