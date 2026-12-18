# affectUI import

Source: https://www.affectui.com (https://www.affectui.com/r/registry.json). Licence: MIT, Copyright (c) 2026 Florian Höller (adfects).

| | count |
| --- | --- |
| items in the source registry | 75 |
| imported | 9 |
| flagged for review | 5 |
| excluded | 66 |

## Categories

- Composants pour produits d'IA: 3
- Illustrations animées: 6

## Notes

- Read from https://github.com/flohoeller/affectui at commit 04c27aa1c154c1edee89858848521e48af9b89e8: the 75 items llms.txt marks « Free »; licence MIT (LICENSE of the repository, « Copyright (c) 2026 Florian Höller (adfects) »).
- No affectUI Pro item was listed, fetched or read; the « -clean » style files of the repository are not imported.
- Each stylesheet's colours map onto Dahomey's tokens in their own scheme (light rules, and the :where(.dark, [data-theme=dark]) rules); gradients flattened, glows, shadows and backdrops removed.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- affectui-region-dach: gradient
- affectui-empty-calendar: gradient
- affectui-side-folder: gradient, glass
- affectui-tab-overload: gradient
- affectui-team-invite: gradient

## Excluded

- duplicate: primitive que Dahomey a déjà (composant Dahomey du même nom ou équivalent d'un import : Glint, vip/ui, Watermelon, Cojeev, Calm UI) (37): avatar, badge, breadcrumb, button, card, checkbox, code-block, color-picker, context-menu, date-picker, dialog, dropdown-menu, empty-state, filter-menu, form-field, hover-card, icon-button, kbd, number-input, otp-input, pagination, popover, resizable, scroll-area, segmented-control, select, separator, skeleton, spinner, switch, tag-input, text-area, text-field, time-picker, toggle-group, tooltip, tree-view
- duplicate: ce qui a changé depuis la dernière visite : Depuis votre dernière visite (devl) (1): change-summary
- duplicate: fil de discussion avec assistant : Fil de discussion imbriqué (ReactFrame) ; sans démo, il demande les messages de l'application (1): comment-thread
- duplicate: décisions en attente à deux réponses : Pile de décisions en attente (ReactFrame) (1): decision-inbox
- duplicate: barre d'actions sous un message : Actions sous un message (Knowns), Barre d'actions sous une réponse d'IA (devl) (1): message-actions
- duplicate: pile de notifications : Pile de notifications (devl) (1): notification-stack
- duplicate: liste de démarrage animée : Liste de démarrage (vip/ui), Onboarding Checklist (Watermelon) (1): progress-tracker
- duplicate: avis sur une réponse : Avis sur une réponse (BJORK), Note en étoiles (vip/ui) (1): rating
- duplicate: barre de réactions : Reaction Bar (Glint) (1): reaction-bar
- duplicate: pastille de réflexion : Thinking indicator (Dahomey) (1): thinking-loader
- duplicate: panneau d'astuces : Panneau d'astuces contextuelles (ReactFrame) (1): tips-panel
- duplicate: carte d'appel d'outil : Tool call (vip/ui, Knowns, Smooth UI) (1): tool-call-card
- duplicate: bandeau de logos : Marquee (Dahomey, Cojeev) (1): logo-marquee
- duplicate: mur de témoignages : Mur de témoignages (BJORK) (1): testimonial-wall
- construit sur les logos de vrais outils (Slack, HubSpot, Gmail…) (1): agent-team
- duplicate: carrousel de pochettes en 3D : Coverflow Carousel (Smooth UI) (1): cover-flow
- construit autour du logo d'un assistant d'IA réel (1): enrichment-orbit
- effet interdit : nuage « givré » fait de flous et de halo lumineux autour (l'effet entier) (1): frost-cloud
- effet interdit : nuage lumineux (lueur) (1): glow-cloud
- construit sur les logos de vrais outils (Gmail, Slack, Notion…) (1): integration-beam
- mur de logos de vraies marques (Figma, GitHub, Stripe…) (1): integration-grid
- duplicate: pile de calques isométrique : Layer Stack (Glint) (1): layer-stack
- construit sur les logos d'outils et d'assistants d'IA réels (1): lead-sourcing
- construit sur les logos de vraies entreprises (1): logo-cluster
- construit sur les logos des éditeurs de modèles d'IA (1): model-orbit
- roue des noms et logos des modèles d'IA de vrais éditeurs (1): model-wheel
- duplicate: grille de fond qui dérive : fonds à grille (Glint, AI Canvas, Knowns) (1): grid-background
- duplicate: chiffres à rouleaux : Odometer (Dahomey) (1): number-ticker
- duplicate: squelette à reflet : Skeleton (Smooth UI, Cojeev) (1): shimmer-loader
- duplicate: texte qui sort du flou : Text effect / Blur fade (Dahomey) (1): text-reveal

