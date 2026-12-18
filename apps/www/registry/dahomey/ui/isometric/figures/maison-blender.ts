import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-blender",
  title: "Blender",
  description: "Un blender et ses fruits : le couvercle se soulève, le bol se lève de son socle, les fruits sautent.",
  category: "maison",
  tags: ["blender", "mixeur", "jus", "smoothie", "fruits", "cuisine", "électroménager"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [22, 22, 13], r: 4 },
    { kind: "dots", points: [[22, 8, 7], [22, 14, 7]], level: "off", size: 1.4 },
    { kind: "cyl", at: [11, 11, 13], radius: 7.5, top: 10, h: 28, inset: 0.8, group: "jar" },
    { kind: "line", points: [[18, 4, 18], [20, 2, 30]], group: "jar" },
    { kind: "line", points: [[7, 19, 32], [11, 22, 34], [16, 20, 31]], group: "jar" },
    { kind: "cyl", at: [11, 11, 41], radius: 10.4, top: 9, h: 3, inset: 0.6, group: "lid", tone: "accent" },
    { kind: "sphere", at: [30, 6, 5], radius: 5, group: "fruit" },
    { kind: "sphere", at: [32, 18, 4.5], radius: 4.5, group: "fruit" },
    { kind: "cyl", at: [24, 28, 0], radius: 3, top: 1, h: 12, inset: 0.4, group: "fruit" },
  ],
  groups: { lid: { move: [0, 0, 9] }, jar: { move: [0, 0, 5] }, fruit: { move: [0, 0, 6] } },
  mark: "lid",
};

export default figure;
