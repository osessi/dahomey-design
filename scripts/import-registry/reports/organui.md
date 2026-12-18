# OrganUI import

Source: https://organui.com (https://raw.githubusercontent.com/organui/organui/21439ee45a2efb8cd9d970e9b56405b294e3744d/packages/registry/registry.json). Licence: MIT, Copyright (c) 2026 OrganUI contributors.

| | count |
| --- | --- |
| items in the source registry | 148 |
| imported | 36 |
| flagged for review | 2 |
| excluded | 112 |

## Categories

- Composants cliniques: 5
- Imagerie et ADN: 2
- Aides de calcul cliniques: 5
- IA clinique: 6
- Graphiques en aires: 3
- Graphiques en barres: 7
- Courbes et survie: 3
- Secteurs et anneaux: 3
- Radars: 1
- Graphiques radiaux: 1

## Notes

- Repository https://github.com/organui/organui, branch master, commit 21439ee45a2efb8cd9d970e9b56405b294e3744d: packages/registry/registry.json (148 items), packages/ui primitives and apps/web examples.
- Code only: organ and condition models (GLB), molecule structures (PDB), WHO growth tables and other datasets keep their own licences and are never imported, bundled or loaded.
- Items marked « coming soon » on organui.com (and the off-site growth chart) are skipped.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- organui-dna-helix: canvas colours
- organui-scan-viewer: canvas colours

## Excluded

- marked « coming soon » on organui.com (not released): skipped (8): patient-banner, allergy-list, problem-list, news2-chart, vital-signs, lab-results, growth-chart, fhir
- the viewer of the organ models: without the models (own licences, not imported) it has nothing to show (1): organ-viewer
- loads its structures (PDB / mmCIF datasets) from the RCSB Protein Data Bank at runtime: datasets are not imported (1): molecule-viewer
- a 3D model viewer whose GLB model (own licence: CC BY, CC BY-SA or BodyParts3D) is hosted by OrganUI: models are not imported, so it has nothing to show (44): adrenals, appendix, bladder, brain, breast, cell, diaphragm, ear, esophagus, eye, gallbladder, hair, heart, intestines, joints, kidneys, larynx, liver, liver-lobule, lungs, lymph, muscles, nails, nerves, nose, pancreas, parathyroid, pharynx, pineal, pituitary, prostate, salivary-glands, skeleton, skin, spinal-cord, spleen, stomach, teeth, thymus, thyroid, tongue, uterus, vessels, vestibular
- the viewer of the conditions, on OrganUI's 3D organ models (not imported) (1): condition-viewer
- a condition shown on OrganUI's 3D organ models (GLB, own licences): models are not imported, so it has nothing to show (28): abdominal-aortic-aneurysm, acl-rupture, acute-angle-closure-glaucoma, acute-appendicitis, acute-otitis-media, addisons-disease, autoimmune-hepatitis, benign-prostatic-hyperplasia, breast-cancer, crohns-disease, ectopic-pregnancy, gallstone-disease, graves-disease, hodgkin-lymphoma, ischaemic-stroke, kidney-stones, laryngeal-cancer, lobar-pneumonia, lumbar-disc-herniation, melanoma, myasthenia-gravis, myocardial-infarction, oesophageal-cancer, pancreatic-cancer, peptic-ulcer-disease, pituitary-adenoma, primary-hyperparathyroidism, rheumatoid-arthritis
- a stylesheet only (heartbeat animation, ECG paper, severity colours): no component to preview, and it would add CSS variables to the project's globals (1): utilities
- organ explorer pages on OrganUI's 3D models (not imported) (3): explorer-01, explorer-02, explorer-03
- built from items marked « coming soon » (vital signs, lab results, patient banner, NEWS2 chart, allergy and problem lists) (2): dashboard-01, dashboard-02
- duplicate: a standard stacked area chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-area-census
- duplicate: a standard gradient area chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-area-heart-rate
- duplicate: a standard step area chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-area-oxygen
- duplicate: a standard multiple bars chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-bar-vaccinations
- duplicate: a standard multiple lines chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-line-blood-pressure
- duplicate: a standard line with dots chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-line-glucose
- duplicate: a standard line with labels chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-line-hba1c
- duplicate: a standard step line chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-line-insulin
- duplicate: a standard donut with a total chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-pie-occupancy
- duplicate: a standard two-series radar chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-radar-outcomes
- duplicate: a standard radar with a circular grid chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-radar-sleep
- duplicate: a standard radar chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-radar-symptoms
- duplicate: a standard stacked radial chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-radial-fluids
- duplicate: a standard radial with text chart (shadcn/ui's chart pattern) already listed (Evil Charts, vip/ui charts, Dahomey charts); only the sample data differs (1): chart-radial-steps
- duplicate: the same insulin bar chart with another tooltip style that only shows on hover: nothing distinct at rest (all 9 tooltip variants left out) (8): chart-tooltip-insulin, chart-tooltip-insulin-line, chart-tooltip-insulin-no-indicator, chart-tooltip-insulin-custom-label, chart-tooltip-insulin-label-formatter, chart-tooltip-insulin-no-label, chart-tooltip-insulin-formatter, chart-tooltip-insulin-icons
- duplicate: the same insulin bar chart with a tooltip that only shows on hover: nothing distinct at rest (all 9 tooltip variants left out) (1): chart-tooltip-insulin-advanced

