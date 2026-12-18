# SmoothUI import

Source: https://smoothui.dev (https://smoothui.dev/r/registry.json). Licence: MIT, Copyright (c) 2024 Eduardo Calvo.

| | count |
| --- | --- |
| items in the source registry | 279 |
| imported | 232 |
| flagged for review | 71 |
| excluded | 47 |

## Categories

- Effets ASCII: 1
- Texte animé: 34
- Transitions: 21
- Formulaires: 21
- Interface: 40
- IA: 15
- Effets et interactions: 72
- Sections: 28

## Notes

- SmoothUI's `tokens` item (its palette and the focus-ring, focus-ring-within, state-transition and overlay-surface utilities) is not installed: the classes and variables are rewritten onto Dahomey's tokens, so every component follows the theme.
- No GSAP in the registry: gooey-popover, the one component built on it, is left out (a motion rewrite of its 450-line timeline was not worth it).
- The ASCII renderer (`ascii-render`) joins the « Effets ASCII » family; its preview renders one of Dahomey's own 3D bots instead of SmoothUI's portrait.
- No stock or source picture is used: SmoothUI's own pictures (its site, its image CDN) and its demo gallery are replaced by Dahomey renders from `public/demo-media/render-*.webp`. Items and demos that play a video are left out (no free stand-in).

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- smooth-cta-1: gradient
- smooth-cta-3: gradient
- smooth-header-3: gradient
- smooth-header-4: gradient
- smooth-header-5: gradient
- smooth-pricing-1: gradient
- smooth-pricing-2: gradient
- smooth-pricing-3: gradient
- smooth-shared: gradient
- smooth-stats-1: gradient
- smooth-stats-2: gradient
- smooth-team-1: gradient
- smooth-team-2: gradient
- smooth-agent-avatar: canvas colours
- smooth-ai-reasoning: gradient
- smooth-ai-task-list: gradient
- smooth-aperture-blur-transition: canvas colours
- smooth-arcade-pixel: gradient, canvas colours
- smooth-ascii-render: canvas colours
- smooth-aurora-curtain: gradient, canvas colours
- smooth-book: gradient
- smooth-border-beam: gradient
- smooth-breakable-vinyl: gradient
- smooth-breakpoint-indicator: glass
- smooth-card-swipe-deck: gradient
- smooth-chroma-blur-transition: canvas colours
- smooth-country-picker: glass
- smooth-dialog: glass
- smooth-dither-chart: canvas colours
- smooth-dither-image: canvas colours
- smooth-dock: glass
- smooth-drawing-cursor: canvas colours
- smooth-expandable-cards: gradient, glass
- smooth-file-tree: glow
- smooth-floating-navbar: glass
- smooth-folder-reveal: gradient
- smooth-glass-card: gradient, glass
- smooth-glow-hover-card: gradient
- smooth-gravity-stars: gradient, canvas colours
- smooth-holographic-foil: gradient
- smooth-hover-expand: gradient
- smooth-image-generation-panel: gradient, glass
- smooth-interactive-image-selector: gradient, glass
- smooth-liquid-metal: gradient, canvas colours
- smooth-motion-loader: gradient
- smooth-music-toggle: gradient
- smooth-orb: gradient, canvas colours
- smooth-peelable-sticker: gradient
- smooth-photo-stack: gradient
- smooth-pixel-brush-canvas: glow, canvas colours
- smooth-pixel-flow-field: gradient, canvas colours
- smooth-prism-sweep-transition: canvas colours
- smooth-product-card: gradient, glass
- smooth-progressive-blur: gradient, glass
- smooth-reviews-carousel: glass
- smooth-scroll-image-reveal: gradient
- smooth-scroll-progress: gradient
- smooth-scrollable-card-stack: glass
- smooth-sdf-blob-transition: canvas colours
- smooth-shader-reveal-transition: canvas colours
- smooth-shine-text: gradient
- smooth-skeleton: gradient
- smooth-button: gradient
- smooth-social-hover-card: gradient
- smooth-swap-panel: gradient
- smooth-switchboard-card: gradient, glow
- smooth-theme-toggle: gradient
- smooth-tilt-card: gradient
- smooth-unlock-face-id: gradient
- smooth-vector-editor-toolbar: glass
- smooth-wallet-card: gradient

## Excluded

- SmoothUI's installer, not a component (1): cli
- does not type-check: error TS2305: Module '"lucide-react"' has no exported member 'Github'. (2): footer-3, footer-4
- a wall of brand logos: trademarks, not ours to show (4): logo-cloud-1, logo-cloud-2, logo-cloud-3, logo-cloud-4
- does not type-check: error TS2307: Cannot find module 'popmotion' or its corresponding type declarations. (1): apple-invites
- does not type-check: error TS2307: Cannot find module 'react-day-picker' or its corresponding type declarations. (1): calendar
- does not type-check: error TS2307: Cannot find module 'radix-ui' or its corresponding type declarations. (2): combobox, context-menu
- calls a hook conditionally (useSpring inside a condition): a real bug (1): exposure-slider
- built on GSAP (no GSAP in the registry); a motion rewrite of its timeline was not worth its 450 lines (1): gooey-popover
- does not type-check: error TS2307: Cannot find module 'react-use-measure' or its corresponding type declarations. (2): image-metadata-preview, infinite-slider
- does not type-check: error TS2307: Cannot find module 'usehooks-ts' or its corresponding type declarations. (1): job-listing-component
- does not type-check: error TS2307: Cannot find module '@radix-ui/react-slot' or its corresponding type declarations. (1): magnetic-button
- does not type-check: error TS2307: Cannot find module 'input-otp' or its corresponding type declarations. (1): otp-slots
- does not type-check: error TS2307: Cannot find module '@radix-ui/react-tabs' or its corresponding type declarations. (1): phototab
- does not type-check: error TS2307: Cannot find module '@radix-ui/react-popover' or its corresponding type declarations. (2): rich-popover, user-account-avatar
- does not type-check: error TS2305: Module '"../ai-orb-face/types"' has no exported member 'Palette'. (1): shader-tint
- an orb with a glow: a halo, outside the house style (1): siri-orb
- a theme: Dahomey has its own ten (7): theme-candy, theme-indigo, theme-blue, theme-red, theme-orange, theme-green, theme
- an agent skill file, not a component (1): skill
- needs siri-orb, which is excluded (an orb with a glow: a halo, outside the house style) (3): ai-orb-face, morph-surface, chat-template
- needs morph-surface, which is excluded (needs siri-orb, which is excluded (an orb with a glow: a halo, outside the house style)) (1): ai-input
- no working demo to preview it (12): ai-approval-flow, video-modal, video-ambient, tweet-card, pinned-list, dynamic-island, auth-form, ai-sources, ai-message, ai-conversation, ai-citation, ai-branch

## Notes per item

- smooth-ai-branch: demo left out, it imports @/components/smoothui/siri-orb
- smooth-ai-conversation: demo left out, it imports @/components/smoothui/siri-orb
- smooth-ai-message: demo left out, it imports @/components/smoothui/siri-orb
- smooth-auth-form: demo does not compile, left out
- smooth-dynamic-island: demo does not compile, left out
- smooth-pinned-list: demo does not compile, left out
- smooth-tweet-card: demo left out, it imports @/components/smoothui/index

