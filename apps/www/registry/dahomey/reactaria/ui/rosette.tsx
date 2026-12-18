/**
 * Liste de choix du kit React Aria, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { SVGProps } from "react";

const ROSETTE = (() => {
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / 8 - Math.PI / 2;
    return `${(12 + 8.6 * Math.cos(a)).toFixed(2)} ${(12 + 8.6 * Math.sin(a)).toFixed(2)}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= 8; i++) d += `A3.6 3.6 0 0 1 ${point(i)}`;
  return `${d}Z`;
})();

type RosetteProps = Omit<SVGProps<SVGSVGElement>, "ref"> & { size?: number | string; strokeWidth?: number | string; absoluteStrokeWidth?: boolean };

/** Dahomey's sign for « done »: a rosette with its check, drawn in the current colour. Takes lucide's props. */
export function Rosette({ size = 24, strokeWidth = 2, absoluteStrokeWidth, className, fill, ...props }: RosetteProps) {
  void absoluteStrokeWidth;
  void fill;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d={ROSETTE} />
      <path d="M8.4 12.2l2.4 2.4 4.8-5.1" />
    </svg>
  );
}
