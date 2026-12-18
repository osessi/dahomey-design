# AI Canvas import

Source: https://aicanvas.me (https://github.com/aicanvas-me/aicanvas/tree/5304e37f4e7a8ce4dacd59c4a8f04873fde676d8/components-workspace). Licence: MIT, Copyright (c) 2026 AI Canvas.

| | count |
| --- | --- |
| items in the source registry | 78 |
| imported | 72 |
| flagged for review | 48 |
| excluded | 2 |

## Categories

- Arrière-plans interactifs: 13
- Typographie animée: 8
- Interrupteurs et bascules: 3
- Boutons animés: 3
- Piles de cartes: 8
- Galeries et carrousels: 5
- Progression et envois: 3
- Horloges et calendriers: 2
- Widgets: 4
- Fenêtres et présence: 2
- Navigation: 2
- Objets 3D: 2
- Verre: 17

## Notes

- Duplicates, installable but not listed: signature-pad (twin of Dahomey's Signature pad (also hairline and vip/ui signature pads)); text-blur-reveal (twin of Dahomey's Blur fade (words rising out of a blur)); tilted-coverflow (twin of smoothui's Coverflow Carousel); pill-toggle (a plain switch: Dahomey's own Switch).
- Read from the repository at commit 5304e37f4e7a8ce4dacd59c4a8f04873fde676d8: the catalogue index (app/lib/component-registry.tsx) and every free component folder (components-workspace/<folder>/index.tsx). Nothing of AI Canvas Premium is in the repository or read.
- Icons: AI Canvas's Line icons are not MIT; each one is swapped for its lucide-react equivalent (aicanvas.icons.json).
- framer-motion reads motion/react; the dark-mode checks read Dahomey's data-theme as well as a .dark class.
- Neutral sand backdrops become Dahomey's stage surface; Tailwind palette classes map to Dahomey tokens. A component's own drawn palette (canvas, inline colours) is kept as its art; forbidden effects (decorative gradients, glows, gold, coloured shadows) are flattened by per-item patches.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- aicanvas-wave-lines: canvas colours
- aicanvas-distortion-grid: canvas colours
- aicanvas-grid-lines: canvas colours
- aicanvas-bubble-field: canvas colours
- aicanvas-noise-bg: canvas colours
- aicanvas-x-grid: canvas colours
- aicanvas-dot-grid: canvas colours
- aicanvas-runway-loader: gradient
- aicanvas-flip-calendar: gradient
- aicanvas-traveldeck: gradient
- aicanvas-particle-sphere: gradient, canvas colours
- aicanvas-sphere-lines: canvas colours
- aicanvas-magnetic-dots: canvas colours
- aicanvas-magnetic-logo-cluster: gradient
- aicanvas-particle-constellation: canvas colours
- aicanvas-neon-clock: gradient
- aicanvas-noise-field: canvas colours
- aicanvas-glass-navbar: glass
- aicanvas-glass-tab-bar: glass
- aicanvas-glass-tags: gradient, glass
- aicanvas-glass-card: gradient, glass
- aicanvas-glass-modal: gradient, glass
- aicanvas-glass-dock: glass
- aicanvas-glass-slider: gradient, glow, glass
- aicanvas-glass-toggle: gradient, glass
- aicanvas-glass-music-player: gradient, glow, glass
- aicanvas-glass-notification: gradient, glass
- aicanvas-glass-sidebar: glass
- aicanvas-glass-user-menu: gradient, glass
- aicanvas-glass-toast: glass
- aicanvas-glass-search-bar: gradient, glass
- aicanvas-glass-stepper: gradient, glass
- aicanvas-glass-progress: gradient, glow, glass
- aicanvas-glass-ai-compose: gradient, glass
- aicanvas-meet-the-crew: gradient
- aicanvas-label-cards: gradient
- aicanvas-sticker-wall: canvas colours
- aicanvas-jar-of-emotions: gradient
- aicanvas-halo-type: gradient
- aicanvas-slice-type: canvas colours
- aicanvas-stack-tower: gradient
- aicanvas-radial-cards: gradient
- aicanvas-new-project-modal: glass
- aicanvas-voice-chat-pill: glass
- aicanvas-upload-progress: gradient
- aicanvas-curious-ai: canvas colours
- aicanvas-mood-tracker: gradient
- aicanvas-diamond-grid: gradient, canvas colours

## Excluded

- needs the geist pixel font package the site does not carry, and duplicates the scramble texts already listed (Dahomey Decode text, vip/ui Text Scramble) (1): scramble-text
- a cryptocurrency swap widget: crypto is kept out of Dahomey, as for logos and beUI's swap (1): crypto-swap

