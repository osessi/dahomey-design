# uiception import

Source: https://uiception.com (https://raw.githubusercontent.com/jefferypippitt/uiception/13d4b24d3513df2befebe3c8b9ecb42647a5bf9b/registry.json). Licence: MIT, Copyright (c) 2026 Jeffery Pippitt.

| | count |
| --- | --- |
| items in the source registry | 140 |
| imported | 11 |
| flagged for review | 2 |
| excluded | 128 |

## Categories

- Héros: 2
- Fonctionnalités: 4
- Chiffres clés: 2
- Tarifs: 1
- Questions fréquentes: 1
- Nouveautés: 1

## Notes

- Read from the repository https://github.com/jefferypippitt/uiception at commit 13d4b24d3513df2befebe3c8b9ecb42647a5bf9b: registry.json and each curated block's public/r/<name>.json.
- Blocks that load pictures from uiception.com, show third-party brands or need a package the site does not have are left out with their reason; the others are compared with the blocks Dahomey already lists.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- uiception-how-it-works-section-v1: gradient
- uiception-feature-section-v2: gradient

## Excluded

- utilitaire serveur qui résout les images de uiception.com (aucun bloc retenu n'en a besoin) (1): block-media
- ajouterait gsap (5): hero-section-v2, how-it-works-section-v2, hero-section-v7, hero-section-v10, feature-section-v10
- images servies par uiception.com (block-media) : licence des images non précisée (43): hero-section-v1, blog-section-v1, blog-section-v2, navbar-section-v1, navbar-section-v2, navbar-section-v3, navbar-section-v5, navbar-section-v6, navbar-section-v7, navbar-section-v8, navbar-section-v10, cta-section-v1, footer-section-v3, footer-section-v4, footer-section-v5, hero-section-v4, hero-section-v6, hero-section-v8, hero-section-v11, hero-section-v12, case-study-section-v1, case-study-section-v2, changelog-section-v3, changelog-section-v4, testimonials-section-v1, testimonials-section-v2, testimonials-section-v4, testimonials-section-v5, testimonials-section-v6, testimonials-section-v7, feature-section-v4, feature-section-v11, gallery-section-v1, gallery-section-v2, gallery-section-v3, gallery-section-v4, gallery-section-v5, gallery-section-v6, team-section-v1, team-section-v2, team-section-v3, portfolio-v3, portfolio-v6
- marques de tiers (logos, produits ou sociétés réels) (33): brands-section-v2, brands-section-v3, brands-section-v4, brands-section-v1, brands-section-v5, brands-section-v6, brands-section-v7, brands-section-v8, brands-section-v9, brands-section-v10, cursor-terminal, partners-section-v1, partners-section-v2, partners-section-v3, partners-section-v4, spreadsheet, google-chrome, google-chrome-windows, google-chrome-windows-with-video, macbook-pro, macbook-pro-with-image, macbook-pro-with-video, mac-studio-display, mac-studio-display-with-image, mac-studio-display-with-video, iphone-17-pro-max, iphone-17-pro-max-with-image, iphone-17-pro-max-with-video, google-chrome-with-image, google-chrome-with-video, google-chrome-windows-with-image, comparison-section-v1, comparison-section-v2
- doublon des sections « À propos » déjà listées (calmui, avara) (1): about-section-v1
- effet interdit : dock en verre dépoli (pas de sous-section « verre » sur cette base) (1): navbar-section-v4
- doublon des barres de navigation simples déjà listées (calmui, avara) (1): navbar-section-v9
- doublon des terminaux animés (glint, devl, helpmarq) ; maquette de fenêtre macOS (1): mac-os-terminal
- doublon de helpmarq/event-stream-vapor (flux d'évènements JSON qui s'écrit) (1): event-stream
- doublon des appels à l'action centrés déjà listés (calmui, avara, reactframe) (2): cta-section-v2, cta-section-v5
- ajouterait @paper-design/shaders-react (4): cta-section-v3, cta-section-v4, feature-section-v6, feature-section-v9
- s'appuie sur retro-dither de Canvas UI, une autre bibliothèque dont la licence n'est pas donnée dans le dépôt (1): cta-section-v6
- maquette de Windows Terminal (produit nommé) ; doublon des terminaux (1): cta-section-v7
- doublon des pieds de page à colonnes (calmui, avara) ; icônes de réseaux sociaux (1): footer-section-v1
- doublon des pieds de page à colonnes (calmui, avara) (1): footer-section-v2
- doublon des sections de contact (calmui) ; lien YouTube (1): contact-section-v1
- doublon des champs de consigne d'IA (composer Dahomey, assistant-ui) (1): simple-chatbot
- doublon : héros centré avec le champ de consigne simple-chatbot (déjà couvert) (1): hero-section-v5
- doublon des héros centrés minimalistes (calmui, avara) (1): hero-section-v13
- doublon des notes en étoiles (calmui, beui) (1): stats-section-v1
- graphiques par le composant chart de shadcn/ui ; doublon des cartes de statistiques (evilcharts) (3): stats-section-v2, stats-section-v4, stats-section-v5
- doublon des blocs de commande d'installation (devl, glint, mdxcn) (1): code-block
- doublon des nouveautés en cartes (calmui, devl) (1): changelog-section-v2
- doublon des FAQ en accordéon déjà listées (calmui, avara, knowns, reactframe) (3): faq-section-v1, faq-section-v2, faq-section-v4
- doublon des FAQ en accordéon déjà listées (calmui, avara, knowns, reactframe) ; s'appuie sur l'accordéon Radix de shadcn/ui (1): faq-section-v3
- doublon des FAQ façon documentation (calmui, mdxcn) (1): faq-section-v5
- logotypes de sociétés dans les cartes ; doublon des témoignages en bento (calmui) (1): testimonials-section-v3
- doublon des grilles de fonctionnalités en bento (calmui, avara, devl) (1): feature-section-v5
- doublon des grilles de fonctionnalités d'IA en colonnes (calmui, devl) (1): feature-section-v7
- doublon des grilles de fonctionnalités à bordures (calmui, avara) ; nomme un produit (Incharge) (1): feature-section-v8
- doublon des grilles de tarifs à quatre offres (calmui, avara, reactframe) (1): pricing-section-v1
- doublon des grilles de tarifs avec bascule mensuel/annuel (calmui, avara) (2): pricing-section-v2, pricing-section-v3
- ajouterait vgpu, @vgpu/wgsl (2): pricing-section-v4, portfolio-v5
- ajouterait @tabler/icons-react (1): pricing-section-v5
- ajouterait next-mdx-remote, katex (1): portfolio-v1
- modèle de site entier (portfolio), pas un bloc (2): portfolio-v2, portfolio-v4
- ajouterait @clerk/nextjs, @clerk/ui (1): landing-page-v1
- modèle de site entier (page d'accueil), pas un bloc (1): landing-page-v2
- modèle de page complet (Solari) qui dépend de la feuille globale du modèle : rendu cassé dans un aperçu (bruit coloré plein cadre) ; l'afficheur à palettes existe déjà (avara/split-flap) (1): landing-page-v3

