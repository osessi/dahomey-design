/*
 * Demo data for the charts catalogue: deterministic (a seeded generator, fixed dates), so the
 * server and the browser draw the same thing. Figures of a made-up product, not of this site.
 */

/** Small seeded generator (mulberry32), for stable demo noise. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** 30 days of visits in November 2026, with the same period of October dashed. */
export const DAILY_VISITS = (() => {
  const rand = seeded(7);
  return Array.from({ length: 30 }, (_, i) => {
    const weekend = [6, 0].includes(new Date(2026, 10, i + 1).getDay());
    const trend = 1480 + i * 22;
    const visites = Math.round(trend * (weekend ? 0.72 : 1) + (rand() - 0.5) * 260);
    const avant = Math.round((1380 + i * 9) * (weekend ? 0.74 : 1) + (rand() - 0.5) * 200);
    return { jour: `${i + 1} nov.`, visites, avant };
  });
})();

/** Revenue and costs per month, in euros. */
export const MONTHLY_REVENUE = (() => {
  const rand = seeded(11);
  return MONTHS.map((mois, i) => ({
    mois,
    revenus: Math.round((28_000 + i * 2_100 + (rand() - 0.4) * 4_000) / 10) * 10,
    couts: Math.round((19_000 + i * 900 + (rand() - 0.5) * 2_400) / 10) * 10,
  }));
})();

/** Sign-ups per month and per channel. */
export const SIGNUPS_BY_CHANNEL = (() => {
  const rand = seeded(23);
  return MONTHS.map((mois, i) => ({
    mois,
    direct: Math.round(120 + i * 8 + rand() * 40),
    recherche: Math.round(90 + i * 11 + rand() * 36),
    partenaires: Math.round(40 + i * 5 + rand() * 24),
  }));
})();

/** Response time per week, median and 95th percentile, in ms. */
export const LATENCY = (() => {
  const rand = seeded(5);
  return Array.from({ length: 12 }, (_, i) => ({
    semaine: `S${i + 37}`,
    p50: Math.round(142 - i * 3 + (rand() - 0.5) * 18),
    p95: Math.round(388 - i * 9 + (rand() - 0.5) * 50),
  }));
})();

export const TOP_PAGES = [
  { label: "/", value: 12_840 },
  { label: "/tarifs", value: 6_420 },
  { label: "/docs/installation", value: 4_980 },
  { label: "/blog/lancement-v2", value: 3_310 },
  { label: "/docs/themes", value: 2_270 },
  { label: "/contact", value: 1_150 },
];

export const TOP_COUNTRIES = [
  { label: "Bénin", value: 8_420 },
  { label: "France", value: 6_960 },
  { label: "Côte d'Ivoire", value: 3_880 },
  { label: "Sénégal", value: 2_710 },
  { label: "Canada", value: 1_940 },
  { label: "Belgique", value: 1_120 },
];

/** A KPI trend: 12 points ending on the current value. */
export function trendTo(value: number, seed: number, spread = 0.22): number[] {
  const rand = seeded(seed);
  const start = value * (1 - spread);
  return Array.from({ length: 12 }, (_, i) => Math.round(start + ((value - start) * i) / 11 + (rand() - 0.5) * value * 0.06 * (i < 11 ? 1 : 0)));
}

/** Visits per channel, for the donut. */
export const CHANNELS = [
  { label: "Recherche", value: 18_420 },
  { label: "Direct", value: 12_230 },
  { label: "Réseaux sociaux", value: 6_140 },
  { label: "Partenaires", value: 3_890 },
  { label: "Autres", value: 1_520 },
];

/** Quarter goals, in % of the target. */
export const GOALS = [
  { label: "Ventes", value: 82 },
  { label: "Rétention", value: 64 },
  { label: "Satisfaction", value: 91 },
];

/** A team's skills against the target profile, from 0 to 5. */
export const SKILLS = [
  { competence: "Design", equipe: 4.2, cible: 4 },
  { competence: "Front-end", equipe: 4.6, cible: 4.5 },
  { competence: "Back-end", equipe: 3.1, cible: 4 },
  { competence: "Données", equipe: 2.4, cible: 3.5 },
  { competence: "Produit", equipe: 3.8, cible: 4 },
  { competence: "Rédaction", equipe: 3.3, cible: 3 },
];

/** One year of daily activity ending on 30 November 2026: quieter weekends, a few days off. */
export const ACTIVITY = (() => {
  const rand = seeded(41);
  const out: { date: string; value: number }[] = [];
  const end = new Date(2026, 10, 30);
  for (let i = 364; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const r = rand();
    const season = 1 + 0.5 * Math.sin(((364 - i) / 365) * Math.PI * 2);
    const value = r < (weekend ? 0.55 : 0.12) ? 0 : Math.round((weekend ? 1.5 : 4) * season * (0.4 + rand() * 1.6));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ date: key, value });
  }
  return out;
})();

/** From channel to trial or demo to customer: every flow is conserved. */
export const JOURNEY = {
  nodes: [
    { id: "recherche", label: "Recherche" },
    { id: "direct", label: "Direct" },
    { id: "reseaux", label: "Réseaux sociaux" },
    { id: "partenaires", label: "Partenaires" },
    { id: "essai", label: "Essai gratuit" },
    { id: "demo", label: "Démo" },
    { id: "client", label: "Client" },
    { id: "abandon", label: "Sans suite" },
  ],
  links: [
    { source: "recherche", target: "essai", value: 2_600 },
    { source: "recherche", target: "demo", value: 600 },
    { source: "direct", target: "essai", value: 1_500 },
    { source: "direct", target: "demo", value: 500 },
    { source: "reseaux", target: "essai", value: 1_100 },
    { source: "reseaux", target: "demo", value: 200 },
    { source: "partenaires", target: "demo", value: 700 },
    { source: "partenaires", target: "essai", value: 200 },
    { source: "essai", target: "client", value: 1_350 },
    { source: "essai", target: "abandon", value: 4_050 },
    { source: "demo", target: "client", value: 820 },
    { source: "demo", target: "abandon", value: 1_180 },
  ],
};

/** A small risk register, scored on 5 × 5 before and after treatment. */
export const RISKS = [
  { id: "r1", name: "Fuite de données clients", inherentLikelihood: 3, inherentImpact: 5, residualLikelihood: 2, residualImpact: 4, netLikelihood: 1, netImpact: 4 },
  { id: "r2", name: "Panne de l'hébergeur", inherentLikelihood: 3, inherentImpact: 4, residualLikelihood: 2, residualImpact: 3, netLikelihood: 2, netImpact: 2 },
  { id: "r3", name: "Hameçonnage d'un compte admin", inherentLikelihood: 4, inherentImpact: 5, residualLikelihood: 2, residualImpact: 5, netLikelihood: 2, netImpact: 3 },
  { id: "r4", name: "Départ d'une personne clé", inherentLikelihood: 3, inherentImpact: 3, residualLikelihood: 3, residualImpact: 2, netLikelihood: 2, netImpact: 2 },
  { id: "r5", name: "Dépendance à un fournisseur unique", inherentLikelihood: 4, inherentImpact: 3, residualLikelihood: 3, residualImpact: 3, netLikelihood: 3, netImpact: 2 },
  { id: "r6", name: "Erreur de facturation", inherentLikelihood: 4, inherentImpact: 2, residualLikelihood: 2, residualImpact: 2, netLikelihood: 1, netImpact: 2 },
  { id: "r7", name: "Non-conformité RGPD", inherentLikelihood: 2, inherentImpact: 5, residualLikelihood: 1, residualImpact: 4, netLikelihood: 1, netImpact: 3 },
  { id: "r8", name: "Perte de sauvegardes", inherentLikelihood: 2, inherentImpact: 4, residualLikelihood: 1, residualImpact: 4, netLikelihood: 1, netImpact: 2 },
  { id: "r9", name: "Rançongiciel", inherentLikelihood: 3, inherentImpact: 5, residualLikelihood: 2, residualImpact: 4, netLikelihood: 1, netImpact: 4 },
  { id: "r10", name: "Retard d'une livraison majeure", inherentLikelihood: 4, inherentImpact: 2, residualLikelihood: 3, residualImpact: 2, netLikelihood: 2, netImpact: 1 },
];
