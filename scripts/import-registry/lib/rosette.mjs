// Dahomey's rosette in place of a check icon (house rule: never a basic checkmark), shared by imports.
// The same kit and rewrite as sources/watermelon.mjs.

/** Dahomey's rosette as a drop-in for a check icon: an eight-lobed outline with its check, in currentColor. */
export const ROSETTE_KIT = `import type { SVGProps } from "react";

const ROSETTE = (() => {
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / 8 - Math.PI / 2;
    return \`\${(12 + 8.6 * Math.cos(a)).toFixed(2)} \${(12 + 8.6 * Math.sin(a)).toFixed(2)}\`;
  };
  let d = \`M\${point(0)}\`;
  for (let i = 1; i <= 8; i++) d += \`A3.6 3.6 0 0 1 \${point(i)}\`;
  return \`\${d}Z\`;
})();

type RosetteProps = Omit<SVGProps<SVGSVGElement>, "ref"> & { size?: number | string; strokeWidth?: number | string; absoluteStrokeWidth?: boolean };

/** Dahomey's sign for « done »: a rosette with its check, drawn in the current colour. Takes lucide's props. */
export function Rosette({ size = 24, strokeWidth = 2, absoluteStrokeWidth, className, ...props }: RosetteProps) {
  void absoluteStrokeWidth;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d={ROSETTE} />
      <path d="M8.4 12.2l2.4 2.4 4.8-5.1" />
    </svg>
  );
}
`;

/** A check mark is Dahomey's rosette: lucide's check icons become the kit's Rosette (same props). */
const CHECKS = ["Check", "CheckIcon", "CircleCheck", "CircleCheckIcon", "CheckCircle", "CheckCircle2", "CircleCheckBig", "BadgeCheck", "CheckCircleIcon"];
export function rosettes(code) {
  let used = false;
  const out = code.replace(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["'];?/g, (whole, list) => {
    const keep = [];
    const ros = [];
    for (const part of list.split(",")) {
      const t = part.trim();
      if (!t) continue;
      const [name, alias] = t.split(/\s+as\s+/);
      if (CHECKS.includes(name)) ros.push(alias ?? name);
      else keep.push(t);
    }
    if (!ros.length) return whole;
    used = true;
    return [keep.length ? `import { ${keep.join(", ")} } from "lucide-react";` : "", ...ros.map((l) => `import { Rosette as ${l} } from "@/kit/rosette";`)].filter(Boolean).join("\n");
  });
  return { code: out, used };
}

