import type { Figure, Part } from "../types";

// A one-time code token on a desk: a fob with a screen of code bars, its button and its key ring.
const figure: Figure = {
  slug: "securite-otp-token",
  title: "Jeton à code unique",
  description: "Un jeton d'authentification à code unique : le bouton s'enfonce, le nouveau code se lève de l'écran.",
  category: "securite",
  tags: ["double authentification", "code", "jeton", "otp", "connexion", "2fa"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -10, -3], size: [104, 60, 3], r: 4 },
    { kind: "line", closed: true, points: Array.from({ length: 32 }, (_, k): [number, number, number] => [-12 + 9 * Math.cos((k / 32) * Math.PI * 2), 20 + 9 * Math.sin((k / 32) * Math.PI * 2), 1]), strong: true },
    { kind: "box", at: [-4, 14, 0], size: [8, 12, 6], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [70, 40, 10], r: 9 },
    { kind: "panel", face: "z", at: 10, rect: [8, 8, 46, 32], r: 3, plate: true },
    ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ kind: "box", at: [12 + k * 5.6, 14, 10], size: [3.6, 12, 1.2], r: 0.8, inset: 0.3, group: "code", tone: k < 3 ? "accent" : "base" })),
    { kind: "cyl", at: [58, 20, 10], radius: 6, h: 2.4, inset: 0.8, group: "button" },
  ],
  groups: { code: { move: [0, 0, 6] }, button: { move: [0, 0, -1.8] } },
  mark: "code",
};

export default figure;
