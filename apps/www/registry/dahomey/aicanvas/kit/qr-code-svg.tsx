"use client";

/**
 * QR code (Dahomey), from AI Canvas (https://aicanvas.me).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey Design (MIT): the `QRCodeSVG` component the AI Canvas peel card renders, drawn with the
// `qrcode` package the site already ships instead of adding qrcode.react. Same props it uses.
import QRCode from "qrcode";
import type { CSSProperties } from "react";

export function QRCodeSVG({
  value,
  size = 128,
  level = "M",
  bgColor = "#FFFFFF",
  fgColor = "#000000",
  style,
}: {
  value: string;
  size?: number;
  level?: "L" | "M" | "Q" | "H";
  bgColor?: string;
  fgColor?: string;
  style?: CSSProperties;
}) {
  const qr = QRCode.create(value, { errorCorrectionLevel: level });
  const n = qr.modules.size;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" style={style} role="img" aria-label="QR code">
      <rect width={n} height={n} fill={bgColor} />
      <path d={d} fill={fgColor} />
    </svg>
  );
}
