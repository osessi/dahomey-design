# UI Layouts import

Source: https://www.ui-layouts.com (https://www.ui-layouts.com/r/registry.json). Licence: MIT, Copyright (c) 2024 UI LAYOUT.

| | count |
| --- | --- |
| items in the source registry | 331 |
| imported | 74 |
| flagged for review | 38 |
| excluded | 257 |

## Categories

- Boutons: 20
- Cartes: 5
- Carrousels et défilants: 2
- Formulaires: 5
- Fenêtres et tiroirs: 6
- Onglets et accordéons: 6
- Masques et images: 8
- Défilement et mise en page: 1
- Sections: 21

## Notes

- Every ui-layouts item is a demo that installs its component, or a section block. A bare component entry is left out when a demo ships it: install the demo, keep the component.
- Credits were read in every file: the « external » folder (code ui-layouts credits to other libraries), Cruip, dub.co, vaul, a gist and iphone-duo are left out.
- Items that read ui-layouts' own pictures (served from its site, outside the MIT code) are left out. Stock photos (Unsplash, Pexels, Cloudinary, Freepik, Wikimedia) are replaced by Dahomey's own 3D renders and bots, composed as WebP in `public/demo-media/render-*.webp`; an installed demo points at `/demo-media/…`, so a project brings its own pictures there. Items that play a stock video are left out.
- Liquid glass items are left out: glassmorphism is outside the house style, and it is the whole of what they do.
- Components needing npm packages the site does not carry (embla-carousel, swapy, cobe, vaul, react-day-picker, @react-three, sonner, react-dropzone…) fail the type check and are left out rather than adding dependencies for them.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- layouts-btn-bg-shine: gradient
- layouts-btn-animated-gradient: gradient
- layouts-button-active: gradient
- layouts-button-hover-right: gradient
- layouts-btn-click-down: gradient
- layouts-btn-hover-down: gradient
- layouts-btn-hover-multiple: gradient
- layouts-btn-hover-top-flip: gradient
- layouts-btn-hover-left-flip: gradient
- layouts-btn-hover-top-slowflip: gradient
- layouts-btn-text-change: gradient
- layouts-btn-cross-arrow: gradient
- layouts-btn-black-shadow: gradient
- layouts-btn-arrow-right: gradient
- layouts-btn-rotating-gradient: gradient, glass
- layouts-stripecard2: gradient
- layouts-symbolic-clippath: gradient
- layouts-horizontal-progressive-carousel: glass
- layouts-image-hover-accordion: gradient
- layouts-animated-tabs: gradient, glass
- layouts-image-mousetrail-default: gradient
- layouts-3d-marquee: gradient
- layouts-linear-modal-center-content: gradient, glass
- layouts-linear-modal-standalone: glass, gradient
- layouts-gallery-modal-accordion: glass
- layouts-dialog-default: gradient, glass
- layouts-hero-ai-value-proposition: gradient, glass
- layouts-feature-hero: gradient, glow
- layouts-feature-bento: gradient, glass
- layouts-feature-velocity: gradient
- layouts-about-sass: glow
- layouts-about-whyus: gradient
- layouts-team-clippath: gradient, glass
- layouts-stats-bento: gradient
- layouts-messenger-testimonial: glass
- layouts-chat-interface-testimonial: gradient
- layouts-testimonial-basic: gradient, glass
- layouts-marque-testimonial: gradient

## Excluded

- credited to another library: adapted from chuspeeism/iphone-duo (jadon7), with its own assets (3): iphone-duo-demo, iphone-duo-slider, iphone-duo
- the component alone: it installs with each of its demos (31): color-picker, scroll-text, scroll-text-marquee, randomized-text-effect, globe, responsive-header, progressive-carousel, magnified-doc, tabs, swapy, timeline-animation, scroll-animation, mousetrail, marquee, liquid-glass, blur-vignette, liquid-gradient, accordion, tags-input, phone-input, datetime-input, multi-selector, file-upload, linear-modal, dialog, media-modal, responsive-modal, directional-drawer, motion-drawer, spotlight, carousel
- does not type-check: error TS2307: Cannot find module '@/components/website/ui/input' or its corresponding type declarations. (1): default-color-picker
- does not type-check: error TS2307: Cannot find module 'sonner' or its corresponding type declarations. (2): raws-color-picker, responsive-modal-default
- does not type-check: error TS2307: Cannot find module '@number-flow/react' or its corresponding type declarations. (7): motion-number-upvotes, motion-number-input, number-flow-trading, growth-plans, pricing-overview, pricing-grow-business, subscription-details
- does not type-check: error TS2307: Cannot find module '@/components/ui/slider' or its corresponding type declarations. (4): motion-number-slider, dual-range-slider, position-range-slider, static-range-slider
- plays on scroll only: cropped in a preview (1): text-scroll-animation
- does not type-check: error TS2307: Cannot find module '@motionone/utils' or its corresponding type declarations. (2): scroll-text-marquee-unidirectional, scroll-text-marquee-bidirectional
- does not type-check: error TS2307: Cannot find module 'cobe' or its corresponding type declarations. (2): card-globe, card-globe-white
- credited to another library (ui-layouts' « external » folder) (21): img-ripple-effect, r3f-blob, mesh-shadergradient, mesh-gradient-background3, mesh-gradient-background2, mesh-gradient-background, horizontal-scroll, stacking-card, css-image-stacking, css-card-stacking, smooth-scroll, sticky-gallery, sticky-hero-section, sparkles, sparkles-globe, sparkles-section, sparkles-title, sparkles-title2, sparkles-title3, sparkles-title4, sparkles-branding
- does not type-check: error TS2307: Cannot find module '@/components/ui/cursor-follow-text' or its corresponding type declarations. (1): hover-footer
- does not type-check: error TS2307: Cannot find module 'vaul' or its corresponding type declarations. (1): responsive-header-default
- does not type-check: error TS2307: Cannot find module '@/assets/preview/Preview' or its corresponding type declarations. (3): boxgrid, creative-tab, linear-modal-default
- filler labels over a plain image grid (2): conditionGrid, normalGrid
- a « Buy me a coffee » widget for ui-layouts itself (1): buyme-acoffee
- credited to another library: adapted from Cruip tutorials (cruip-tutorials.vercel.app) (2): creative-hover-card, gradient-border
- the author's own name and title as sample copy, on a red gradient (1): hovercard3
- does not type-check: error TS2307: Cannot find module '@/components/website/constant' or its corresponding type declarations. (9): productcard1, productcard2, productcard3, productcard6, vertical-progressive-carousel, gallery-modal-unsplash, align-slider, number-slider, autostart-slider
- sample copy uses brand names (Nike) (1): productcard4
- sample copy uses brand names (Air Jordan) (1): productcard5
- does not type-check: error TS2307: Cannot find module '@radix-ui/react-tooltip' or its corresponding type declarations. (1): magnified-tab
- does not type-check: error TS2307: Cannot find module 'swapy' or its corresponding type declarations. (4): default-swapy, opacity-swapy, swapy-handle, swapy-without-components
- sample cards promote the author (« Follow me on X », « Star the repo ») (1): drag-items
- plays on scroll only: an empty pane in a preview (9): timeline-animation-default, scroll-animation-default, scroll-animation-repeat, scroll-animation-text, team-classic, team-expert, stats-banner, spotlight-testimonial, portfolio-experience
- a flat black panel with an emoji headline (1): image-mousetrail-small
- credited to another library: adapted from a gist by coleturner (1): framerhorizontalscroll
- filler testimonials on glowing blue gradient cards (2): default-marquee, verticle-marquee
- a marquee of brand logos (Apple, Google, Facebook): trademarks, not ours to show (1): logos-marquee
- a band of brand logos (X, YouTube, GitHub): trademarks (1): infintyband
- glassmorphism, the whole point of the item (outside the house style) (3): liquid-glass-weather, liquid-glass-mobile-icons, liquid-glass-sidebar-menu
- does not type-check: error TS2305: Module '"lucide-react"' has no exported member 'Github'. (3): liquid-gradient-components, liquid-button, footer-hero
- a shared part with nothing to show on its own (5): slider, animated-beam, code-block, tree-code-viewer, code-tabs-mdx
- does not type-check: error TS2307: Cannot find module '@/components/website/ui/hover-card' or its corresponding type declarations. (3): pass-strength-hover-indicator, pass-strength-inline-indicator, confirm-pass-check
- does not type-check: error TS2307: Cannot find module 'react-phone-number-input' or its corresponding type declarations. (1): phone-input-default
- does not type-check: error TS2307: Cannot find module '@radix-ui/react-slot' or its corresponding type declarations. (1): multi-selector-default
- does not type-check: error TS2307: Cannot find module 'react-dropzone' or its corresponding type declarations. (3): file-upload-default, chat-form-dropzone, imgpreview-dropzone
- does not type-check: error TS2305: Module '"@/lib/utils"' has no exported member 'transition'. (1): imagemodals
- barely visible at rest: a grid of near-black squares (1): bg-blocks-one
- does not type-check: error TS2307: Cannot find module '@/components/ui/animated-beam' or its corresponding type declarations. (5): animated-beam-default, animated-beam-bidirectional, animated-beam-unidirectional, animated-beam-multiple-input, animated-beam-multiple-output
- does not type-check: error TS2307: Cannot find module 'embla-carousel' or its corresponding type declarations. (16): default-slider, classname-slider, scale-slider, thumbnail-slider, autoscroll-slider, vertical-slider, vertical-thumbnail-slider, vertical-thumbnail-autostart-slider, framer-normal-carousel, framer-draggable-carousel, framer-autoplay-carousel, framer-multi-carousel, framer-thumnbails, framer-moveable-thumbnails, framer-drag-sliding-carousel, feature-flow
- does not type-check: error TS2307: Cannot find module '@shadergradient/react' or its corresponding type declarations. (2): hero-digital-success, hero-ai-infrastructure
- a full red gradient hero (1): hero-share-app
- does not type-check: error TS2307: Cannot find module '../../assets/index' or its corresponding type declarations. (3): hero-social-app, hero-ai-ecommerce, hero-financial
- does not type-check: error TS2307: Cannot find module '@repo/shadcn' or its corresponding type declarations. (18): feature-nature, feature-platform, feature-service, about-creative, about-me, about-agency, about-mission, about-bento, about-business, about-vision, about-experience, team-magic, team-social, stack-testimonial, product-packs, startup-plans, footer-bento, footer-detailed
- does not type-check: error TS2305: Module '"lucide-react"' has no exported member 'Codesandbox'. (1): team-modern
- a large purple gradient and an empty grid (1): team-synth
- the same block as team-synth (one file, two names) (1): team-troops
- a large pink gradient and an empty grid (1): team-vr
- does not type-check: error TS2307: Cannot find module './charts' or its corresponding type declarations. (1): advanced-stats
- a large purple gradient behind filler copy (1): stats-section
- does not type-check: error TS2307: Cannot find module '@/components/ui/carousel' or its corresponding type declarations. (1): testimonial-carousel
- sample copy uses real company names and logos (OpenAI, Stripe, Airbnb) (1): work-experience
- does not type-check: error TS2307: Cannot find module '../../assets' or its corresponding type declarations. (1): faq-minimilastic
- carries the UI-Layouts wordmark (1): footer-bold
- does not type-check: error TS2305: Module '"lucide-react"' has no exported member 'Twitter'. (1): footer-minimal
- carries the author's credit and a made-up brand (1): footer-privilege
- carries the UI-Layouts name (1): footer-simple
- does not type-check: error TS2307: Cannot find module '@/components/ui/code-tabs' or its corresponding type declarations. (1): code-tabs
- does not type-check: error TS2307: Cannot find module '@/components/ui/code-block' or its corresponding type declarations. (1): code-block-comp
- does not type-check: error TS2307: Cannot find module '@/components/ui/tree-view-code' or its corresponding type declarations. (1): code-tree-code-viewer
- illegible digits (light ink on light cards) (1): flipcountdown
- a sales banner on a loud gradient (1): special-offer
- credited to another library: credited to vaul (Emil Kowalski) (1): nested-vaul-drawer
- credited to another library: credited to « tom is loading » (1): unsplash-grid
- plays on scroll only: renders broken in a preview (1): sticky-hero-scroll
- does not type-check: error TS2307: Cannot find module '@/components/ui/shimmer-loader' or its corresponding type declarations. (2): shimmer-loader, terminal-ui
- credited to Build UI (buildui.com/recipes/spotlight) (3): demo-spotlight-card2, demo-spotlight-card3, demo-spotlight-card4
- credited to another library: credited to Cruip (1): spotlight-card-cruip
- does not type-check: error TS2307: Cannot find module '@/components/ui/typing-writter' or its corresponding type declarations. (1): type-writter
- does not type-check: error TS1002: Unterminated string literal. (1): image-mousetrail-explorer
- needs ui-layouts' own picture /noise.gif (not shipped) (1): noise-effect
- imports @/lab/hooks/useNewsLetter, which the registry does not serve (1): animated-logo-footer
- needs ui-layouts' own picture /og.jpg (not shipped) (1): stripecard
- needs ui-layouts' own picture /naymur.png (not shipped) (2): hovercard2, faq-founder
- plays a stock video (videos.pexels.com), with no free stand-in (7): creative-clippath, creative-videomasking, splashwater-videomasking, textoverlay-videomasking, hexagon-videomasking, hexagon2-videomasking, media-modal-default
- needs ui-layouts' own picture /cat.svg (not shipped) (1): animal-imagemasking
- needs ui-layouts' own picture /splash.svg (not shipped) (1): watersplash-imagemasking
- needs ui-layouts' own picture /splash-center.svg (not shipped) (2): center-imagemasking, fixedbg-imagemasking
- needs ui-layouts' own picture /adrian.png (not shipped) (1): tailwind-image-accordion
- imports @/hooks/use-media-query, which the registry does not serve (7): image-tab1, image-tab2, img-tabs-standalone, left-directional-drawer, top-directional-drawer, bottom-directional-drawer, image-reveal2
- needs ui-layouts' own picture /apple-touch-icon.png (not shipped) (2): register-tab, liquid-glass-notification
- plays a stock video (cdn.pixabay.com), with no free stand-in (2): video-blur-vignette, blur-vignette-video
- credited to another library: inspired by Steven Tey's smart datetime picker (dub.co) (3): datetime-input-default, time-picker, date-picker
- imports @/components/website/constant, which the registry does not serve (2): gallery-modal-slider, framer-carousel1
- needs ui-layouts' own picture /myself2.webp (not shipped) (1): directional-drawer_default
- needs ui-layouts' own picture /chart_motl5z.webp (not shipped) (1): spotlight-card1
- needs ui-layouts' own picture /chat_se21ao.webp (not shipped) (1): spotlight-card2
- needs ui-layouts' own picture /statistic_ac1ivs.webp (not shipped) (1): spotlight-card3
- needs ui-layouts' own picture /star_tb9ivg.webp (not shipped) (1): spotlight-card4
- imports @/components/ui/accordion, which the registry does not serve (4): creative-experience, faq-tabbed-explorer, faq-glass-card, faq-journey
- imports @/components/ui/tab, which the registry does not serve (1): tools-tab
- needs ui-layouts' own picture /macos.jpg (not shipped) (1): mac-genie
- no working demo to preview it (1): image-mousetrail-without-component

