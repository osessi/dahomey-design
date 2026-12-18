"use client";

/**
 * Receipt Printer demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReceiptPrinter } from "@/registry/dahomey/devsloka/ui/receipt-printer";

const SIZE = 21;

// A decorative stand-in for a real QR code (it doesn't scan). Pass your own in production.
function QrPattern() {
  const isFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= SIZE - 7 && y < 7) || (x < 7 && y >= SIZE - 7);
  const finderCell = (x: number, y: number) => {
    const fx = x >= SIZE - 7 ? x - (SIZE - 7) : x;
    const fy = y >= SIZE - 7 ? y - (SIZE - 7) : y;
    const ring = Math.max(Math.abs(fx - 3), Math.abs(fy - 3));
    return ring !== 2;
  };
  const noise = (x: number, y: number) => ((x * 73 + y * 151 + x * y * 7) % 11) < 5;

  const cells: React.ReactNode[] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const on = isFinder(x, y) ? finderCell(x, y) : noise(x, y);
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />);
    }
  }

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="size-28 text-foreground"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {cells}
    </svg>
  );
}

export default function ReceiptPrinterDemo() {
  return (
    <ReceiptPrinter
      orderId={"\u00234471"}
      merchant="CAFÉ LAGUNE"
      details={["Rue des Cocotiers · Cotonou", "May 17, 2026 · 09:24 AM", "Order #4471 · Table 12"]}
      items={[
        { label: "Vietnamese Coffee", amount: 280 },
        { label: "Cinnamon Roll", amount: 150 },
      ]}
      charges={[
        { label: "Service charge (10%)", amount: 43 },
        { label: "Tax (5%)", amount: 21.5 },
      ]}
      payment={{
        label: "Scan to pay",
        code: <QrPattern />,
        id: "cafe@lagune",
      }}
    />
  );
}
