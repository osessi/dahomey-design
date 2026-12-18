/*
 * Fictional, neutral content for the compliance and learning demos: an imaginary workshop company
 * (« Atelier Nokoué »), control titles written for Dahomey (not the standard's text), invented
 * subprocessors described by what they do, and a short course on the lake city of Ganvié.
 */
import type { Framework, SoaEntry, Subprocessor, TrustCommitment, TrustDocument, TrustFramework, TrustUpdate } from "@/registry/dahomey/ui/compliance/compliance-core";
import type { ComplianceIconName } from "@/registry/dahomey/ui/compliance/compliance-ui";
import type { QuizKey, QuizQuestion } from "@/registry/dahomey/ui/lms/lms-core";

export const FRAMEWORK: Framework = {
  id: "iso27001",
  name: "ISO/IEC 27001",
  version: "2022",
  controls: [
    {
      id: "c-5-1",
      ref: "5.1",
      section: "Mesures organisationnelles",
      title: "Politiques de sécurité de l'information",
      description: "Une politique générale, déclinée par thème, approuvée par la direction, connue des équipes et relue chaque année.",
      measures: [
        { id: "m1", name: "Politique générale signée par la direction", state: "implemented", owner: "Afi Mensah", evidence: 2 },
        { id: "m2", name: "Politiques thématiques (accès, sauvegarde, télétravail)", state: "implemented", owner: "Afi Mensah", evidence: 3 },
        { id: "m3", name: "Revue annuelle inscrite au calendrier", state: "in-progress", owner: "Koffi Agbo" },
      ],
    },
    {
      id: "c-5-9",
      ref: "5.9",
      section: "Mesures organisationnelles",
      title: "Inventaire des informations et des actifs",
      description: "Chaque actif qui porte de l'information a un propriétaire et une place dans l'inventaire.",
      measures: [
        { id: "m4", name: "Inventaire des postes et des serveurs", state: "implemented", owner: "Koffi Agbo", evidence: 1 },
        { id: "m5", name: "Inventaire des applications en ligne", state: "in-progress", owner: "Koffi Agbo" },
      ],
    },
    {
      id: "c-5-15",
      ref: "5.15",
      section: "Mesures organisationnelles",
      title: "Contrôle d'accès",
      description: "Les droits suivent le besoin d'en connaître ; ils sont revus quand quelqu'un arrive, change de poste ou part.",
      measures: [
        { id: "m6", name: "Revue trimestrielle des droits", state: "not-started", owner: "Nadia Sow" },
        { id: "m7", name: "Départs : comptes fermés le jour même", state: "implemented", owner: "Nadia Sow", evidence: 4 },
      ],
    },
    {
      id: "c-5-23",
      ref: "5.23",
      section: "Mesures organisationnelles",
      title: "Sécurité des services en nuage",
      measures: [],
    },
    {
      id: "c-6-3",
      ref: "6.3",
      section: "Mesures liées aux personnes",
      title: "Sensibilisation et formation",
      description: "Chaque personne suit une sensibilisation à l'arrivée, puis chaque année ; les exercices d'hameçonnage sont suivis.",
      measures: [
        { id: "m8", name: "Module « Hameçonnage : les bons réflexes »", state: "implemented", owner: "Afi Mensah", evidence: 6 },
        { id: "m9", name: "Campagne d'exercice d'hameçonnage", state: "in-progress", owner: "Koffi Agbo" },
      ],
    },
    {
      id: "c-6-7",
      ref: "6.7",
      section: "Mesures liées aux personnes",
      title: "Travail à distance",
      measures: [
        { id: "m10", name: "Charte du télétravail", state: "implemented", owner: "Nadia Sow", evidence: 1 },
        { id: "m11", name: "Disques des portables chiffrés", state: "implemented", owner: "Koffi Agbo", evidence: 2 },
      ],
    },
    {
      id: "c-8-13",
      ref: "8.13",
      section: "Mesures technologiques",
      title: "Sauvegarde des informations",
      description: "Sauvegardes chiffrées, hors site, et restaurations testées.",
      measures: [
        { id: "m12", name: "Sauvegarde quotidienne chiffrée hors site", state: "implemented", owner: "Koffi Agbo", evidence: 1 },
        { id: "m13", name: "Test de restauration trimestriel", state: "not-started", owner: "Koffi Agbo" },
        { id: "m14", name: "Sauvegarde des postes de travail", state: "not-applicable" },
      ],
    },
    {
      id: "c-8-24",
      ref: "8.24",
      section: "Mesures technologiques",
      title: "Usage de la cryptographie",
      measures: [
        { id: "m15", name: "TLS 1.2 au minimum sur tous les services", state: "implemented", owner: "Koffi Agbo", evidence: 1 },
        { id: "m16", name: "Rotation des clés documentée", state: "not-started" },
      ],
    },
  ],
};

export const SOA: SoaEntry[] = [
  { id: "s-5-1", ref: "5.1", title: "Politiques de sécurité de l'information", section: "Organisationnelles", applicable: true, reasons: ["regulatory", "best-practice"], maturity: "defined", justification: "Socle du système de management." },
  { id: "s-5-9", ref: "5.9", title: "Inventaire des informations et des actifs", section: "Organisationnelles", applicable: true, reasons: ["risk"], maturity: "managed" },
  { id: "s-5-15", ref: "5.15", title: "Contrôle d'accès", section: "Organisationnelles", applicable: true, reasons: ["contractual", "risk"], maturity: "initial" },
  { id: "s-5-23", ref: "5.23", title: "Sécurité des services en nuage", section: "Organisationnelles", applicable: true, reasons: [], maturity: "initial" },
  { id: "s-6-3", ref: "6.3", title: "Sensibilisation et formation", section: "Personnes", applicable: true, reasons: ["best-practice"], maturity: "managed" },
  { id: "s-7-4", ref: "7.4", title: "Surveillance de la sécurité physique", section: "Physiques", applicable: false, reasons: [], maturity: "none", justification: "Aucun local à nous : les serveurs sont chez l'hébergeur, dont le certificat couvre ce point." },
  { id: "s-7-10", ref: "7.10", title: "Supports de stockage", section: "Physiques", applicable: false, reasons: [], maturity: "none" },
  { id: "s-8-13", ref: "8.13", title: "Sauvegarde des informations", section: "Technologiques", applicable: true, reasons: ["contractual", "risk"], maturity: "defined" },
  { id: "s-8-28", ref: "8.28", title: "Codage sécurisé", section: "Technologiques", applicable: null, reasons: [], maturity: "none" },
];

export const TRUST = {
  organization: { name: "Atelier Nokoué", tagline: "Logiciel de gestion pour les ateliers et les artisans. Voici comment nous protégeons vos données, et les preuves qui vont avec.", mark: "AN" },
  frameworks: [
    { id: "iso", name: "ISO/IEC 27001", status: "certified", detail: "Certificat valable jusqu'en mars 2028" },
    { id: "rgpd", name: "RGPD", status: "self-assessed", detail: "Registre des traitements tenu à jour" },
    { id: "soc2", name: "SOC 2 Type II", status: "in-progress", detail: "Audit prévu au deuxième trimestre" },
    { id: "hds", name: "Hébergement de données de santé", status: "in-progress", detail: "Dossier déposé" },
  ] satisfies TrustFramework[],
  commitments: [
    { id: "c1", category: "Données", title: "Chiffrées partout", text: "AES-256 au repos, TLS 1.2 ou plus en transit, clés tournées chaque année.", icon: "key" },
    { id: "c2", category: "Données", title: "Hébergées en Europe", text: "Production et sauvegardes dans deux centres de données distincts de l'Union européenne.", icon: "server" },
    { id: "c3", category: "Accès", title: "Double authentification", text: "Obligatoire pour l'équipe ; proposée à tous les clients.", icon: "lock" },
    { id: "c4", category: "Accès", title: "Droits revus chaque trimestre", text: "Chaque accès à la production est justifié, tracé et revu.", icon: "users" },
    { id: "c5", category: "Surveillance", title: "Journaux conservés un an", text: "Les accès et les actions sensibles sont journalisés et surveillés.", icon: "eye" },
    { id: "c6", category: "Surveillance", title: "Test d'intrusion annuel", text: "Mené par un cabinet indépendant ; synthèse disponible sur demande.", icon: "shield" },
  ] satisfies (TrustCommitment & { icon: ComplianceIconName })[],
  documents: [
    { id: "d1", title: "Politique de sécurité de l'information", category: "Politiques", access: "request", updated: "2026-10-02", pages: 12 },
    { id: "d2", title: "Politique de confidentialité", category: "Politiques", access: "public", updated: "2026-09-15", pages: 8, href: "/confidentialite" },
    { id: "d3", title: "Certificat ISO/IEC 27001", category: "Certificats", access: "request", updated: "2026-03-20", pages: 2 },
    { id: "d4", title: "Déclaration d'applicabilité", category: "Certificats", access: "request", updated: "2026-03-20", pages: 18 },
    { id: "d5", title: "Synthèse du test d'intrusion 2026", category: "Rapports", access: "nda", updated: "2026-07-11", pages: 9 },
    { id: "d6", title: "Plan de continuité d'activité", category: "Rapports", access: "nda", updated: "2026-05-30", pages: 21 },
  ] satisfies TrustDocument[],
  subprocessors: [
    { id: "p1", name: "Hébergeur cloud", category: "Infrastructure", purpose: "Serveurs, bases de données et sauvegardes", location: "France et Allemagne" },
    { id: "p2", name: "Service de courriel transactionnel", category: "Communication", purpose: "Envoi des notifications et des factures", location: "Irlande" },
    { id: "p3", name: "Prestataire de paiement", category: "Paiement", purpose: "Encaissement des abonnements par carte", location: "Union européenne" },
    { id: "p4", name: "Outil de support client", category: "Support", purpose: "Tickets et messagerie avec les clients", location: "Pays-Bas" },
    { id: "p5", name: "Mesure d'audience sans cookie", category: "Analyse", purpose: "Statistiques de visite agrégées, sans suivi individuel", location: "France" },
  ] satisfies Subprocessor[],
  updates: [
    { id: "u1", date: "2026-11-28", tag: "Sous-traitant", title: "Nouveau service de courriel transactionnel", text: "Les notifications passent par un nouveau prestataire, hébergé en Irlande. Aucune donnée nouvelle ne lui est confiée." },
    { id: "u2", date: "2026-10-02", tag: "Politique", title: "Politique de sécurité révisée", text: "Révision annuelle : ajout d'une section sur l'usage des assistants d'écriture et sur le travail à distance." },
    { id: "u3", date: "2026-07-11", tag: "Audit", title: "Test d'intrusion 2026 terminé", text: "Aucune faille critique. Deux points moyens corrigés en dix jours ; la synthèse est disponible sous NDA." },
    { id: "u4", date: "2026-03-20", tag: "Certificat", title: "Certification ISO/IEC 27001 renouvelée", text: "Audit de renouvellement réussi, sans non-conformité majeure." },
  ] satisfies TrustUpdate[],
};

/* ------------------------------------------------------------- learning */

export const SCORM_SCOS = [
  { id: "reperer", title: "Repérer un message piégé", src: "/demo-scorm/hameconnage/sco-1.html" },
  { id: "verifier", title: "Vérifier un lien", src: "/demo-scorm/hameconnage/sco-2.html" },
  { id: "evaluation", title: "Évaluation", src: "/demo-scorm/hameconnage/sco-3.html" },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: "q1", kind: "single", prompt: "Sur quel lac Ganvié est-elle bâtie ?", choices: [{ id: "a", label: "Le lac Ahémé" }, { id: "b", label: "Le lac Nokoué" }, { id: "c", label: "Le lac Toho" }], hint: "La vidéo le dit dès sa première phrase." },
  { id: "q2", kind: "boolean", prompt: "À Ganvié, les maisons reposent sur des pilotis." },
  { id: "q3", kind: "multiple", prompt: "Qu'est-ce que la vidéo montre de Ganvié ?", choices: [{ id: "a", label: "Des maisons sur pilotis" }, { id: "b", label: "Un pont qui relie toutes les maisons" }, { id: "c", label: "Des pirogues" }, { id: "d", label: "Un marché flottant" }], points: 2 },
  { id: "q4", kind: "text", prompt: "Avec quelle embarcation va-t-on d'une maison à l'autre ?", hint: "Un seul mot suffit." },
  { id: "q5", kind: "single", prompt: "Quand le marché flottant ouvre-t-il ?", choices: [{ id: "a", label: "Tôt le matin" }, { id: "b", label: "À midi" }, { id: "c", label: "À la tombée de la nuit" }] },
];

export const QUIZ_KEY: Record<string, QuizKey> = {
  q1: { correct: ["b"], explanation: "Ganvié s'étend sur le lac Nokoué." },
  q2: { correct: ["true"], explanation: "Les maisons sont posées sur des pilotis, au-dessus de l'eau." },
  q3: { correct: ["a", "c", "d"], explanation: "La vidéo montre des maisons sur pilotis, des pirogues et le marché flottant ; on passe d'une maison à l'autre en pirogue." },
  q4: { correct: ["pirogue", "la pirogue", "en pirogue", "une pirogue", "pirogues"], explanation: "On s'y déplace en pirogue." },
  q5: { correct: ["a"], explanation: "Le marché flottant ouvre tôt le matin." },
};
