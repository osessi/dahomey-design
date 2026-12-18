/*
 * Icons from Lucide (ISC License, Copyright (c) 2026 Lucide Icons and
 * Contributors), redrawn on the Dahomey grid. In a project, install them with
 * @dahomey/icon-lucide-house… or pick any of the library on /icons.
 */
import type { IconData } from "@/lib/icon-engine";
import { Icon, IconStyleProvider } from "@/registry/dahomey/ui/icon";

const B = 18; // stroked, closed outer shape

const icons: Record<string, IconData> = {
  house: {
    b: [
      "M15 21V13A1 1 0 0 0 14 12H10A1 1 0 0 0 9 13V21",
      ["M3 10A2 2 0 0 1 3.709 8.472L10.709 2.472A2 2 0 0 1 13.291 2.472L20.291 8.472A2 2 0 0 1 21 10V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19Z", B],
    ],
  },
  bell: {
    b: [
      "M10.268 21A2 2 0 0 0 13.732 21",
      ["M3.262 15.326A1 1 0 0 0 4 17H20A1 1 0 0 0 20.74 15.327C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8C6 12.499 4.589 13.956 3.262 15.326", B],
    ],
  },
  heart: {
    b: [
      ["M2 9.5A5.5 5.5 0 0 1 11.591 5.824A.56 .56 0 0 0 12.409 5.824A5.49 5.49 0 0 1 22 9.5C22 11.79 20.5 13.5 19 15L13.508 20.313A2 2 0 0 1 10.508 20.332L5 15C3.5 13.5 2 11.8 2 9.5", B],
    ],
  },
  calendar: {
    b: ["M8 2V5", "M16 2V5", ["M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z", B], "M3 9H21"],
  },
};

const rows = [
  { label: "Contour", style: {} },
  { label: "Plein", style: { variant: "filled" } },
  { label: "Duotone", style: { variant: "duotone", color: "primary", secondaryColor: "brand-3" } },
  { label: "Tirets, coins vifs", style: { line: "dashed", corners: "sharp", weight: 1.5 } },
  { label: "Dégradé", style: { gradient: true, weight: 2.5 } },
] as const;

export default function IconDemo() {
  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <IconStyleProvider key={row.label} value={row.style}>
          <div className="flex items-center gap-5">
            <span className="w-32 text-sm text-muted-foreground">{row.label}</span>
            {Object.entries(icons).map(([name, data]) => (
              <Icon key={name} icon={data} size={28} />
            ))}
          </div>
        </IconStyleProvider>
      ))}
    </div>
  );
}
