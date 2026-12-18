import type { Figure, Part, Vec3 } from "../types";

// A main line of commits along x; a feature branch leaves it, gains two commits and merges back.
const commits = [
  { id: "m0", p: [0, 0, 4] as Vec3 },
  { id: "m1", p: [22, 0, 4] as Vec3 },
  { id: "m2", p: [44, 0, 4] as Vec3 },
  { id: "m3", p: [76, 0, 4] as Vec3 },
  { id: "f0", p: [38, 26, 4] as Vec3 },
  { id: "f1", p: [58, 26, 4] as Vec3 },
];
const at = (id: string) => commits.find((c) => c.id === id)!.p;
const links: [string, string][] = [
  ["m0", "m1"],
  ["m1", "m2"],
  ["m2", "m3"],
  ["m1", "f0"],
  ["f0", "f1"],
  ["f1", "m3"],
];

const figure: Figure = {
  slug: "git-branches",
  title: "Branches Git",
  description: "Un historique de commits avec une branche qui part et revient : le commit sous le pointeur monte, ses liens suivent.",
  category: "code",
  tags: ["git", "branche", "commit", "fusion", "versionnage", "historique"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -12, 0], size: [100, 50, 4], r: 4 },
    ...links.map(([a, b]): Part => ({ kind: "line", points: [at(a), at(b)], ends: [a, b], strong: true })),
    ...commits
      .slice()
      .sort((a, b) => a.p[0] + a.p[1] - (b.p[0] + b.p[1]))
      .map((c): Part => ({ kind: "cyl", at: c.p, radius: 5.5, h: 4, inset: 1, group: c.id, tone: c.id[0] === "f" ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(commits.map((c) => [c.id, { move: [0, 0, 10] }])),
  mark: "f1",
  spread: 0.2,
};

export default figure;
