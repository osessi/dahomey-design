// Hand fixes to Andromeda Legacy, kept across re-imports.
export default {
  files: {
    // Its tokens are Dahomey's theme variables (color-mix, oklch): three.js reads hex only, so each
    // stop is painted on a 1 px canvas and read back as #rrggbb.
    "components/Planet.tsx": [
      [`    const accent = (stop: Extract<keyof typeof tokens.color.accent, number>) =>
      getComputedStyle(container).getPropertyValue(\`--andromeda-accent-\${stop}\`).trim() ||
      tokens.color.accent[stop];`, `    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const toHex = (css: string) => {
      if (!probe) return css;
      const el = document.createElement('span');
      el.style.color = css;
      container.appendChild(el);
      const resolved = getComputedStyle(el).color;
      el.remove();
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = resolved;
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      return \`#\${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}\`;
    };
    const accent = (stop: Extract<keyof typeof tokens.color.accent, number>) =>
      toHex(getComputedStyle(container).getPropertyValue(\`--andromeda-accent-\${stop}\`).trim() || tokens.color.accent[stop]);`],
    ],
    // The Andromeda logo is AI Canvas's mark: a lucide glyph stands in for it, same props.
    "AndromedaIcon.tsx": [
      [/import type \{ SVGProps \} from 'react';[\s\S]*$/, `import type { SVGProps } from 'react';
import { Orbit } from 'lucide-react';

type AndromedaIconProps = {
  size?: number;
  mono?: boolean;
} & SVGProps<SVGSVGElement>;

export function AndromedaIcon({ size = 24, mono = false, style = undefined }: AndromedaIconProps) {
  return <Orbit size={size} strokeWidth={1.5} aria-hidden="true" style={{ display: 'block', color: mono ? 'currentColor' : 'var(--primary)', ...style }} />;
}
`],
    ],
  },
};
