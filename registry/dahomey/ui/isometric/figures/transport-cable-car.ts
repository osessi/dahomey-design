import type { Figure, Vec3 } from "../types";

// Two pylons on rising ground along -y, a cable between them and a cabin hanging from it.
const A: Vec3 = [0, 30, 46];
const B: Vec3 = [0, -70, 86];
const along = (t: number): Vec3 => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
const T0 = 0.42;
const DT = 0.22;
const hang = along(T0);

const figure: Figure = {
  slug: "transport-cable-car",
  title: "Téléphérique",
  description: "Deux pylônes sur la pente, un câble et une cabine suspendue : la cabine monte le long du câble.",
  category: "transport",
  tags: ["téléphérique", "câble", "montagne", "cabine", "remontée", "pylône"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "x", from: -24, to: 24, profile: [[46, -4], [-90, -4], [-90, 38], [-60, 34], [10, 10], [46, 2]], r: 3 },
    { kind: "taper", at: [-5, -75, 36], size: [10, 10, 50], top: [4, 4], r: 1 },
    { kind: "box", at: [-8, -72, 84], size: [16, 4, 3], r: 1 },
    { kind: "line", points: [[0, 30, 46], [0, -70, 86]], strong: true },
    { kind: "line", points: [[-6, 30, 45], [-6, -70, 85]] },
    { kind: "taper", at: [-5, 25, 4], size: [10, 10, 42], top: [4, 4], r: 1 },
    { kind: "box", at: [-8, 28, 44], size: [16, 4, 3], r: 1 },
    { kind: "cyl", axis: "x", at: [-2, hang[1], hang[2] - 1], radius: 2.2, h: 4, inset: 0.4, group: "cabin" },
    { kind: "line", points: [[0, hang[1], hang[2] - 3], [0, hang[1], hang[2] - 12]], strong: true, group: "cabin" },
    { kind: "box", at: [-9, hang[1] - 9, hang[2] - 14], size: [18, 18, 2.4], r: 2, group: "cabin" },
    { kind: "box", at: [-10, hang[1] - 10, hang[2] - 32], size: [20, 20, 18], r: 3, group: "cabin", tone: "accent" },
    { kind: "panel", face: "x", at: 10, rect: [hang[1] - 7, hang[2] - 24, hang[1] + 7, hang[2] - 18], r: 1, group: "cabin" },
    { kind: "panel", face: "y", at: hang[1] + 10, rect: [-7, hang[2] - 24, 7, hang[2] - 18], r: 1, group: "cabin" },
  ],
  groups: { cabin: { move: [0, (B[1] - A[1]) * DT, (B[2] - A[2]) * DT] } },
  mark: "cabin",
};

export default figure;
