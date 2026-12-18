# Uai import

Source: https://uaiblocks.dev (https://github.com/victor-teles/uai/tree/ab6847e2c32033a487025c9b2c178ea7c83ed224/src/registry/uai). Licence: MIT, Copyright (c) 2026 Victor Mesquita.

| | count |
| --- | --- |
| items in the source registry | 122 |
| imported | 42 |
| flagged for review | 7 |
| excluded | 52 |

## Categories

- IA et agents: 4
- Blocs IA: 3
- Retours et états: 1
- Marketing: 1
- Sections marketing: 2
- Navigation: 1
- Données: 2
- Pages de contenu: 3
- Commerce: 2
- Parcours d’achat: 3
- Formulaires: 2
- Cartes géographiques: 6
- Accueil et inscription: 2
- Opérations: 7
- Écrans d’application: 3

## Notes

- Index built from the repository tree at commit ab6847e2c32033a487025c9b2c178ea7c83ed224 (src/registry/uai/**/<name>.json); previews are the site's own (src/components/registry/<group>/<name>-preview.tsx).
- Uai's theme item is not installed: its palette gives way to Dahomey's tokens, its motion utilities ship with uai-utils and in styles/uai.css on the site.
- Brazil-specific items (Pix, Boleto, CPF/CNPJ and CEP fields, Brazilian address form, installments) are excluded: national payment brands and documents.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- uai-data-explorer: gradient
- uai-onboarding-wizard: gradient
- uai-workspace-setup: gradient
- uai-map-frame: gradient
- uai-map-legend: gradient
- uai-page-tabs: gradient
- uai-price-summary: gradient

## Excluded

- propre au Brésil : marques de paiement nationales (Pix, Boleto) ou documents et adresses brésiliens (8): address-form, boleto-payment, cep-field, document-field, installment-picker, payment-method-picker, pix-automatico, pix-payment
- duplicate: appels à l’action (calmui, devsloka) (1): call-to-action
- duplicate: tiroirs de panier (karaui, avara) (1): cart-drawer
- duplicate: pages de nouveautés (devsloka, crucible) (1): changelog-page
- duplicate: vérification par code (devsloka/otp-verify) (1): code-verification
- duplicate: fils de commentaires (ReactFrame, assistant-ui) (1): comment-thread
- duplicate: sections de contact (calmui, crucible/parley) (1): contact-section
- duplicate: fils de conversation complets d’assistant-ui (1): conversation-thread
- duplicate: coques de tableau de bord (wideset, karaui) (1): dashboard-shell
- duplicate: FAQ (22 éléments) (1): faq-section
- qualité : aperçus de fonctionnalités dessinés comme des rectangles vides, plus faibles que les autres sections (1): feature-showcase
- duplicate: sections de tarifs (avara/pricing, bjork) (1): pricing-section
- doublon d’avara/product-details (fiche produit) et visuels en aplats gris (1): product-detail
- duplicate: grilles de produits (avara, calmui) (1): product-listing
- duplicate: pages de profil (wideset) (1): profile-page
- duplicate: profils publics (wideset, karaui) (1): public-profile
- duplicate: pages de réglages (wideset, calmui) (1): settings-page
- duplicate: gestion d’équipe (wideset, bjork/permissions-matrix) (1): team-management
- duplicate: sections de témoignages (calmui, bjork) (1): testimonials-section
- duplicate: bandeaux d’annonce (crucible/pennant, calmui) (1): announcement-bar
- duplicate: en-têtes d’application (wideset, calmui) (1): app-header
- duplicate: vues de calendrier (avara, 32 éléments) (1): calendar-view
- duplicate: lignes de panier (avara, karaui) (1): cart-item
- duplicate: entrées de nouveautés (crucible/annals, devsloka) (1): changelog-entry
- duplicate: blocs de code (assistant-ui, mdxcn) (1): code-block
- duplicate: saisies de code (calmui/input-otp, cojeev) (1): code-field
- duplicate: palettes de commandes (59 éléments) (1): command-menu
- duplicate: commentaires (19 éléments) (1): comment
- duplicate: tableaux comparatifs (21 éléments) (1): comparison-table
- duplicate: beui/context-meter (jauge de contexte) (1): context-meter
- duplicate: tableaux de données (vipui, watermelon, wideset) (1): data-table
- nouvelle dépendance @pierre/diffs (1): diff-review
- duplicate: retours en ligne (beui/button-stateful, watermelon) (1): inline-feedback
- duplicate: kanbans (karaui, wideset) (1): kanban-board
- duplicate: messages de conversation (assistant-ui, avara/chat-bubble) (1): message
- duplicate: champs de mot de passe (calmui/input-09) (1): password-field
- duplicate: récupération de mot de passe (devsloka, calmui) (1): password-recovery
- duplicate: galeries produit (avara/image-viewer) (1): product-gallery
- duplicate: zones de consigne d’assistant-ui, vipui, knowns (1): prompt-composer
- duplicate: sélecteurs de quantité (13 éléments) (1): quantity-picker
- does not type-check: error TS2307: Cannot find module @radix-ui/react-separator (2): sign-in-card, sign-up-card
- duplicate: panneaux redimensionnables (vipui, wideset) (1): split-pane
- duplicate: cartes de témoignage (calmui, bjork) (1): testimonial-card
- duplicate: saisie vocale (aicanvas, assistant-ui) (1): voice-input

