import type { Figure, Part, Vec3 } from "../types";

// An optical drive with its tray out, a disc on the tray.
const ring = (cx: number, cy: number, z: number, r: number, group: string): Part => ({
  kind: "line",
  closed: true,
  points: Array.from({ length: 40 }, (_, k): Vec3 => [cx + r * Math.cos((k / 40) * Math.PI * 2), cy + r * Math.sin((k / 40) * Math.PI * 2), z]),
  group,
});

const figure: Figure = {
  slug: "optical-drive",
  title: "Lecteur de disques",
  description: "Un lecteur optique, tiroir sorti et disque posé : le tiroir rentre et sort, le disque se soulève.",
  category: "donnees",
  tags: ["cd", "dvd", "disque", "lecteur", "optique", "archive"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [40, 46, 12], r: 2 },
    { kind: "box", at: [40, 3, 3], size: [26, 40, 3.5], r: 1.2, inset: 0.6, group: "tray" },
    { kind: "panel", face: "z", at: 6.5, rect: [41, 5, 64, 41], r: 1.5, group: "tray" },
    { kind: "panel", face: "x", at: 40, rect: [2, 8, 44, 10], r: 0.8 },
    { kind: "dots", points: [[40, 6, 9], [40, 40, 9]], level: "on", size: 0.9 },
    { kind: "cyl", at: [53, 23, 6.5], radius: 16, h: 0.8, inset: 0.6, group: "disc", tone: "accent" },
    ring(53, 23, 7.3, 10, "disc"),
    { kind: "cyl", at: [53, 23, 7.3], radius: 3, h: 0.3, inset: 0.3, group: "disc" },
  ],
  groups: { tray: { move: [10, 0, 0] }, disc: { move: [0, 0, 10] } },
  mark: "disc",
};

export default figure;
