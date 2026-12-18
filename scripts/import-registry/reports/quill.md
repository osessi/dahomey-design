# Quill import

Source: https://www.quilldesignsystem.com (https://www.quilldesignsystem.com/r/registry.json). Licence: none, Craftwell.

| | count |
| --- | --- |
| items in the source registry | 80 |
| imported | 1 |
| flagged for review | 0 |
| excluded | 77 |

## Categories

- Éléments d'IA: 1

## Notes

- Read from the public registry https://www.quilldesignsystem.com/r/registry.json and its item JSONs on 2026-12-08 (SHA-256 in sources/quill.provenance.json); the popover from shadcn's registry https://ui.shadcn.com/r/styles/base-nova/popover.json (MIT).
- No licence is published: imported on the owner's decision of 7 Dec 2026, Craftwell credited (THIRD_PARTY.md, page credit, file headers).

## Flagged for review

None.


## Excluded

- thème de Quill (palette chaude, police Fraunces, dégradé d'IA) : les jetons Dahomey s'appliquent (1): quill
- remplacé par lucide-react (Material Symbols : pas d'autre jeu d'icônes dans Dahomey) (1): icon
- doublon du badge Dahomey (pastilles de statut) (1): tone-badge
- doublon du badge Dahomey avec une étincelle (1): ai-badge
- doublon du bouton Dahomey avec une étincelle (1): ai-button
- une ligne d'avertissement sous la zone de saisie : trop mince pour un élément (les compositeurs d'assistantui l'ont déjà) (1): ai-notice
- doublon de knowns/thinking-state et de l'indicateur « Thinking » de Dahomey (1): ai-thinking
- doublon des réponses d'assistant (assistantui, devl/reply-toolbar, vipui/chat-01) (1): ai-message
- doublon des citations de sources (knowns/ai-answer, assistantui, bjork/retrieval-inspector) (1): citations
- doublon de bjork/suggested-prompts (1): suggested-prompts
- doublon de hairline/model-picker et devl/model-switcher (1): model-picker
- doublon de beui/todo-list (plan d'agent repliable avec compteur) et assistantui/tool-timeline (1): agent-steps
- doublon de hairline/approval-card (l'agent demande avant d'agir) et knowns/approval-prompt (1): approval-card
- doublon de hairline/clarifying-question et knowns/clarify-choice (l'agent demande de choisir) (1): question-card
- doublon d'assistantui/quota-banner (crédit restant, renouvellement, recharge) et vipui/meter (1): usage-meter
- doublon de bjork/response-feedback (raisons après un pouce bas) (1): ai-feedback
- doublon des zones de consigne (assistantui/composer-slash et composer-attachments, glint/ask-box) (1): prompt-composer
- page d'exemple qui assemble des blocs (doublons) ; pas de sous-section « pages complètes » (3): example-app-page, example-marketing-page, example-auth-page
- règles et compétences pour agents de code (fichiers d'outillage, pas un composant) (1): agent-rules
- script d'auto-contrôle pour agents de code (outillage, pas un composant) (1): check
- doublon de cojeev/activity-feed, knowns/activity-feed, onlytype/activity-feed (1): activity-feed
- doublon des alertes Dahomey (calmui alert-01…07) (1): alerts
- doublon des graphiques en aires et en barres déjà listés (evilcharts, chartory) ; ajouterait le chart shadcn (1): analytics-charts
- doublon des bandeaux d'annonce (knowns/announcement-pill, calmui banner) (1): announcement-banner
- démonstration de badges : primitive Dahomey (1): badge-on-card
- doublon des vues de calendrier Dahomey (calendrier et liste du jour) (1): calendar-page
- doublon des sélecteurs de période (andromeda/date-range-picker, react-aria) (1): calendar-range
- doublon de devl/assistant-start (accueil d'assistant avec grande zone de saisie) (1): ai-home
- doublon de devl/assistant-app et bjork/app-ai-chat (conversation complète avec historique) (1): ai-chat
- doublon de wideset/assistant et assistantui/launcher-bubble (assistant à côté de la page) (1): ai-side-panel
- doublon de wideset/agent-sessions et de l'historique de devl/assistant-app ; ajouterait la barre latérale shadcn (1): conversation-history
- doublon des messageries (beui/message-bubble, geturui, avara/chat-bubble) (1): chat
- doublon des pages de paiement (calmui, reactframe, bjork/payment-method-card) (1): checkout
- doublon de la palette de commandes Dahomey (⌘K) (1): command-palette
- doublon des formulaires de contact (calmui contact, knowns) (1): contact-form
- doublon des bandeaux de cookies (calmui, reactframe) (1): cookie-consent
- doublon des tableaux de bord (knowns/template-app-dashboard, bjork/app-dashboard-shell) (1): dashboard
- doublon des tableaux de membres (calmui table, devl) (1): data-table
- doublon des états vides (calmui empty-01…) (1): empty-state
- doublon des pages 404 (calmui not-found, knowns) (1): error-404
- doublon des FAQ en accordéon (hairline/faq-accordion, knowns, calmui) (1): faq
- doublon des sections de fonctionnalités (calmui features, geturui) (1): feature-section
- doublon des dépôts de fichiers (hairline/drop-zone, devl/upload-tray) (1): file-upload
- doublon des pieds de page (calmui footer, knowns) (1): footer
- doublon des pages de mot de passe oublié (calmui login, devl) (1): forgot-password
- doublon des héros (calmui hero, geturui) (1): hero
- doublon des factures (avara/invoice, pdfcn) (1): invoice
- doublon de devl/kanban-board et vipui/kanban-01 (1): kanban
- doublon des boîtes de réception en deux volets (bjork/app-inbox) (1): list-detail
- doublon des pages de connexion (calmui login, devl/sign-up) (1): login
- doublon des connexions par code (calmui, glint/signup-form) (1): login-minimal
- boutons de connexion à des marques (Google, GitHub, Apple) (1): login-oauth
- doublon des connexions en deux volets avec témoignage (calmui login, devl) (1): login-split-panel
- doublon des clients de messagerie (bjork/app-inbox, avara/email) (1): mail-shell
- doublon des barres de navigation (calmui navbar, uibrik) (1): navbar
- sélecteur des cinq thèmes et pigments de Quill : remplacé par le sélecteur à dix thèmes de Dahomey (1): theme-selector
- doublon des inscriptions à la lettre d'information (calmui, geturui) (1): newsletter
- doublon des listes de notifications (beui/notification-stack, devl) (1): notifications
- doublon des listes de démarrage (devl/launch-list, geturui/welcome-cards) (1): onboarding
- doublon des récapitulatifs de commande (avara/cart, devl/cart-drawer) (1): order-summary
- doublon des vérifications par code (reactframe/otp-verification-block) (1): otp-verification
- doublon des en-têtes de page (reactframe/page-heading) (1): page-header
- doublon des grilles de tarifs à trois formules (calmui pricing-01, devl/pricing-table) (1): pricing
- doublon des cartes de profil (avara/profile-card, cojeev/profile-card) (1): profile-card
- doublon de knowns/search-results (1): search-results
- doublon des cartes de réglages (geturui, calmui) (1): settings
- doublon des coques à barre latérale (knowns/app-shell, devl) (1): sidebar-nav
- doublon des pages d'inscription (calmui signup, devl/sign-up) (1): signup
- boutons d'inscription à des marques (GitHub, Google) (1): signup-social
- doublon des cartes d'indicateurs (geturui, calmui) (1): stat-cards
- doublon des bandeaux de chiffres clés (calmui stats) (1): stats-band
- doublon des pages de réglages à onglets (calmui, reactframe) (1): tabs-page
- doublon des sections équipe (calmui team, aicanvas/meet-the-crew) (1): team-section
- doublon des témoignages (calmui testimonials, glint) (1): testimonial
- doublon des assistants pas à pas (knowns/setup-wizard, gooseui/step-wizard) (1): wizard

