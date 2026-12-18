# Eldora UI import

Source: https://www.eldoraui.site (https://raw.githubusercontent.com/karthikmudunuri/eldoraui/6bb8fd211ecbdfa983f5780bead27d9f3890f20a/apps/www/registry.json). Licence: MIT, Copyright (c) Mudunuri Bhaskara Karthikeya Varma.

| | count |
| --- | --- |
| items in the source registry | 115 |
| imported | 8 |
| flagged for review | 1 |
| excluded | 107 |

## Categories

- Animations de texte: 6
- Arrière-plans animés: 1
- Composants: 1

## Notes

- Read from the repository https://github.com/karthikmudunuri/eldoraui at commit 6bb8fd211ecbdfa983f5780bead27d9f3890f20a: apps/www/public/r/<name>.json and each component's example file.
- Branded device mockups (iPhone, MacBook, Safari, iPad) and brand logos or integrations are excluded by the licence verdict.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- eldoraui-svg-ripple-effect: gradient

## Excluded

- an example, the style or utils (not an item) (60): index, safari-browser-demo, macbook-pro-demo, iphone-17-pro-demo, ipad-demo, browser-demo, browser-demo-2, cobe-globe-demo, cobe-globe-demo-2, cobe-globe-demo-3, cobe-globe-demo-4, cobe-globe-demo-5, github-inline-comments-demo, animated-badge-demo, grid-demo, grid-demo-2, grid-demo-3, grid-demo-4, grid-demo-5, clerk-otp-demo, clerk-otp-demo-2, integrations-demo, integrations-demo-2, terminal-demo, testimonal-slider-demo, map-demo, svg-ripple-effect-demo, svg-ripple-effect-demo-2, animated-frameworks-demo, blur-in-text-demo, fade-text-demo, fade-text-demo-2, fade-text-demo-3, gradual-spacing-text-demo, letter-pull-up-text-demo, multi-direction-slide-text-demo, seperate-away-text-demo, wavy-text-demo, word-pull-up-text-demo, novatrix-background-demo, novatrix-background-demo-2, photon-beam-demo, hacker-background-demo, hacker-background-demo-2, card-flip-hover-demo, scale-letter-text-demo, font-weight-text-demo, animated-grid-pattern-demo, live-button-demo, animated-shiny-button-demo, animated-list-demo, orbit-rotation-demo, logo-timeline-demo, logo-timeline-demo-2, dock-text-demo, dock-text-demo-2, holographic-card-demo, holographic-card-demo-2, holographic-card-demo-3, utils
- maquette d’appareil de marque (Safari), exclue par le verdict de licence (1): safari-browser
- maquette d’appareil de marque (MacBook Pro), exclue par le verdict de licence (1): macbook-pro
- maquette d’appareil de marque (iPhone 17 Pro), exclue par le verdict de licence (1): iphone-17-pro
- maquette d’appareil de marque (iPad), exclue par le verdict de licence (1): ipad
- maquette de navigateur (même famille que les maquettes d’appareils exclues) et primitive separator absente (1): browser
- nouvelles dépendances cobe et react-spring (1): cobe-globe
- marque : reproduit l’interface de commentaires de GitHub (1): github-inline-comments
- qualité (3/5) : pastille d’annonce générique (1): animated-badge
- duplicate: andromeda/card (carte à repères d’angle) et grilles de fond (1): grid
- marque : saisie de code au style de Clerk (1): clerk-otp
- duplicate: cojeev/marquee, glint/arc-marquee (1): marquee
- logos de marques (intégrations) (1): integrations
- nouvelle dépendance @headlessui/react (1): testimonal-slider
- l’image de la carte est servie depuis le CDN personnel de l’auteur (hors dépôt) : rien à importer proprement (1): map
- logos de marques (frameworks) (1): animated-frameworks
- duplicate: smoothui/soft-blur-in (1): blur-in-text
- qualité (3/5) : simple fondu d’entrée (1): fade-text
- qualité (3/5) : deux mots qui glissent (1): multi-direction-slide-text
- duplicate: devient doublon de « Lettres qui montent une à une » (même effet, par mot) (1): word-pull-up-text
- nouvelle dépendance ogl (shader) (1): novatrix-background
- effet interdit : traînées lumineuses avec halo (bloom) (1): photon-beam
- qualité (3/5) : pluie de caractères verts façon Matrix, couleur codée en dur (1): hacker-background
- duplicate: cartes qui se retournent (35 éléments, ex. avara/scroll-split-cards) (1): card-flip-hover
- duplicate: cojeev/variable-proximity, helpmarq/text-variable-weight (graisse qui suit le curseur) (1): font-weight-text
- nouvelle dépendance @react-three/fiber (1): animated-grid-pattern
- qualité (3/5) : bouton avec point vert générique (1): live-button
- effet interdit : reflet brillant qui balaie le bouton (et police chargée depuis Google Fonts) (1): animated-shiny-button
- duplicate: avara/animated-list, smoothui/animated-list (1): animated-list
- icônes de marques (react-icons/si) en orbite (1): orbit-rotation
- logos de marques défilants (1): logo-timeline
- effet interdit : reflet holographique en dégradé (1): holographic-card
- dépend de fichiers internes du site source (@/components/icons, logo, ping-dot) absents de son registre : ne s’installe pas (3): header-01, header-02, footer-01
- logos de marques réelles (OpenAI, Stripe, Linear…) (1): logo-cloud-01
- logos de marques réelles (3): logo-cloud-02, logo-cloud-03, logo-cloud-04
- logos de marques réelles (Google, GitHub…) au-dessus des citations, et autopromotion de la source (1): testimonal-01
- duplicate: murs de témoignages défilants (bjork/marketing-testimonials-wall, calmui) ; citations à la gloire de la source (1): testimonal-02
- duplicate: grilles de témoignages (calmui/testimonials-01…03) ; entreprises réelles (Apple, Vercel) dans les citations (1): testimonal-03
- autopromotion de la source (étapes « Eldora UI » et captures de son site) (1): features-01
- qualité : panneau clair codé en dur qui casse le mode sombre (1): cta-01
- does not type-check: error TS2307: Cannot find module './icons' or its corresponding type declarations. (1): cta-02
- effet interdit : halo radial derrière l’appel (1): cta-03
- duplicate: tarifs à trois formules (avara/pricing, bjork/marketing-pricing) (1): pricing-01
- does not type-check: error TS2307: Cannot find module '@headlessui/react' or its corresponding type declarations. (1): pricing-02

