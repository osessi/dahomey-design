# Wideset import

Source: https://wideset.co (https://wideset.co/r/registry.json). Licence: Apache-2.0, Copyright 2026 Widelab.

| | count |
| --- | --- |
| items in the source registry | 165 |
| imported | 23 |
| flagged for review | 4 |
| excluded | 89 |

## Categories

- Agents et assistants: 6
- Connexion et espaces: 3
- Commerce et abonnement: 3
- Travail en équipe: 4
- Contenus et apprentissage: 2
- Fenêtres et états: 5

## Notes

- Read from the registry https://wideset.co/r/registry.json (each item's files), built from https://github.com/widelab-co/wideset at commit 49d6c9260ce5428318897ecf8db8b1ba85776ee9. Wideset has no paid tier.
- Listed: the blocks Dahomey does not already have (wideset.curation.json). The Wideset components they are built from install with them, unlisted: Dahomey already ships each of those primitives.
- Stylesheet: Wideset's theme.css rewritten onto Dahomey's tokens (wideset-css.mjs), imported by the site's globals.css and installed as the item `wideset-styles`.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- wideset-agent-chat: gradient
- wideset-agent-code: gradient
- wideset-agent-research: gradient
- wideset-agent-states: gradient

## Excluded

- a Wideset primitive no listed block needs: Dahomey already ships it (12): use-theme, accordion, combo-box, multi-select, navigation-bar, progress-stepper, progress-tracker, slider, spreadsheet, status-modal, switch, timepicker
- a browser reset for projects without Tailwind (1): preflight
- the Inter font: Dahomey items take the page's font (Geist) (1): font
- Wideset's token source: rewritten onto Dahomey's tokens (item styles) (1): theme
- compiled layout utilities for projects without Tailwind: Dahomey runs Tailwind (1): block-styles
- duplicate: devl « Tableau kanban d'équipe », vip/ui « Tableau kanban » (1): block-kanban
- quality: at rest an empty creation step (three blank type cards under a heading), and its sample workspaces carry the source's own name (1): block-process
- duplicate: devl « Finances personnelles », vip/ui and Avara dashboards (1): block-finance-dashboard
- duplicate: devl « Mini tableur », Avara « Grille de données modifiable » (1): block-spreadsheet
- duplicate: Chartory « Diagramme de Gantt » (1): block-gantt
- duplicate: devl « Accueil d'un assistant d'IA », BJORK « Application de discussion avec un assistant » (1): block-ai-chat
- duplicate: Avara « Messagerie complète », devl « Messagerie trois panneaux » (1): block-communication
- duplicate: Avara « Calendrier mensuel avec événements », vip/ui « Agenda de la semaine » (1): block-calendar
- duplicate: Knowns « Page de connexion en deux panneaux », devl « Inscription en deux panneaux » (1): block-sign-in
- duplicate: devl « Carte de connexion », Calm UI « Carte de connexion » (1): block-sign-in-card
- duplicate: devl « Inscription centrée », vip/ui « Création de compte » (1): block-sign-up
- a cryptocurrency wallet and swap (BTC, ETH): crypto is left out of Dahomey (1): block-crypto
- duplicate: vip/ui « Tableau de bord SaaS », Hairline « Metric bento » (1): block-analytics
- duplicate: devl « Vue des ventes sur un an » (1): block-sales-overview
- duplicate: vip/ui « Fiches clients », ReactFrame customer tables (1): block-customers
- duplicate: ReactFrame « Fiche client complète », Knowns « En-tête de fiche contact » (1): block-customer-detail
- duplicate: devl « Page de facturation d'un coup d'œil », vip/ui « Facturation » (1): block-billing
- duplicate: Avara « Facture », karaUI « Facture imprimable » (1): block-invoice
- duplicate: devl « Réglages de l'espace et formules », Knowns and vip/ui settings pages (1): block-settings
- duplicate: vip/ui « Membres de l'équipe », devl « Administration des membres » (1): block-team
- duplicate: Calm UI « Guide de mise en route », vip/ui « Liste de démarrage » (1): block-onboarding
- duplicate: Calm UI empty states, devl « Aucun résultat » (1): block-empty-list
- duplicate: devl « Demande d'accès à un document » (1): block-no-access
- duplicate: Calm UI, beUI, devl and Avara 404 pages (1): block-not-found
- duplicate: devl and vip/ui « Mot de passe oublié » (1): block-forgot-password
- duplicate: Calm UI « Vérification de l'adresse e-mail » (1): block-check-email
- duplicate: devl « Activation de la double authentification », ReactFrame « Vérification en deux étapes » (1): block-two-factor
- Google and Microsoft sign-in buttons (other companies' marks); the sign-in cards are duplicates anyway (1): block-sso-sign-in
- duplicate: devl « Catalogue d'intégrations », karaUI integrations section (1): block-integrations
- duplicate: pricing tables already listed (Hairline, BJORK, devl, ReactFrame) (1): block-plans
- duplicate: notification centres already listed (beUI, ReactFrame, Knowns) (1): block-notifications
- duplicate: dashboards already listed (vip/ui, karaUI « Rapport de performance ») (1): block-report
- duplicate: workspace home dashboards already listed (Knowns « Modèle de tableau de bord », devl « Récit du chiffre d'affaires ») (1): block-home
- duplicate: devl « Récit du chiffre d'affaires », vip/ui dashboards (1): block-dashboard
- duplicate: Calm UI « Commande confirmée » (1): block-order-confirmation
- duplicate: devl « Paiement en une page », vip/ui « Paiement en étapes », Knowns « Formulaire de paiement » (1): block-checkout
- duplicate: ReactFrame « Virement en trois étapes » (1): block-send-payment
- duplicate: vip/ui « Commandes d'une boutique » (1): block-orders
- duplicate: vip/ui « Détail de commande » (1): block-order-detail
- duplicate: devl referral gift box (1): block-referrals
- duplicate: vip/ui « Boîte de réception support », Avara « Client de messagerie » (1): block-inbox
- duplicate: devl « Messagerie d'équipe » (1): block-chat
- duplicate: activity feeds already listed (Knowns, Cojeev, devl « Fil des commentaires ») (1): block-activity-feed
- duplicate: devl « Profil social » (1): block-profile
- duplicate: devl « Administration des membres », BJORK « Matrice de rôles et permissions » (1): block-access-requests
- duplicate: Knowns and vip/ui profile settings (1): block-account-settings
- duplicate: devl « Centre d'aide », vip/ui « Centre d'aide » (1): block-help-center
- duplicate: devl « Site de documentation », Knowns documentation template (1): block-article
- duplicate: devl « Accueil d'un drive », vip/ui « Gestionnaire de fichiers » (1): block-files
- duplicate: Hairline « CSV import » (1): block-import
- duplicate: vip/ui « Prise de rendez-vous », Avara « Page de prise de rendez-vous » (1): block-booking
- duplicate: devl « Appel vidéo » (1): block-call
- duplicate: Hairline « Workflow canvas » (1): block-workflow-builder
- duplicate: Knowns « Pipeline de ventes », devl « Pipeline commercial du jour » (1): block-pipeline
- duplicate: ReactFrame « Nouveau mot de passe » (1): block-new-password
- duplicate: devl « Vérification de l'e-mail », vip/ui « Code de vérification » (1): block-verify-email
- duplicate: ReactFrame « Tableau de comptes avec tiroir de fiche », vip/ui « Ticket de suivi » (1): block-task-sidepanel
- duplicate: payment forms already listed (Knowns « Formulaire de paiement ») (1): block-modal-form
- duplicate: Avara « Étapes en deux colonnes », Knowns « Assistant de configuration » (1): block-modal-stepper
- duplicate: vip/ui « Ticket de suivi », ReactFrame task panels (1): block-modal-task
- duplicate: command palettes already listed (Dahomey « Command palette ») (1): block-modal-search
- duplicate: vip/ui « Partage d'un document » (1): block-modal-access
- duplicate: lightboxes already listed (vip/ui image viewer) (1): block-media-viewer
- duplicate: Dahomey « Command palette » (1): block-command-palette
- duplicate: Avara « Menu de compte morphé » (1): block-account-menu
- duplicate: notification centres already listed (beUI, ReactFrame) (1): block-notifications-popover
- duplicate: vip/ui « Visite guidée » (1): block-coach-marks
- duplicate: changelog feeds already listed (Knowns, devl) (1): block-whats-new
- duplicate: devl « Constructeur de requêtes imbriquées », Dahomey filter builder (1): block-filter-popover
- duplicate: confirmations already listed (Glint « Alert Dialog », f-confirmation) (1): block-confirm-delete
- duplicate: beUI « Widget de retour » (1): block-feedback-dialog
- duplicate: Dahomey « Context menu » (1): block-context-menu
- duplicate: devl « Budget de contexte en jetons » (1): block-agent-context

## Notes per item

- wideset-agent-code: unresolved import @/lib/download; unresolved import @/lib/format-date; unresolved import @/features/bookings/bookings-table; unresolved import @/features/rooms/use-rooms; unresolved import @/lib/api-client; unresolved import @/features/bookings/types

