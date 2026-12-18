"use client";

/**
 * Imprimante de ticket de caisse demo, from PersianLabs/ui (https://ui.persian-labs.ir).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: PersianLabs (Taymaz Akbari), https://github.com/persianlabs/ui.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Button } from "@/registry/dahomey/ui/button";
import {
  ReceiptPrinterHeader,
  ReceiptPrinterMachine,
  ReceiptPrinterOutput,
  ReceiptPrinterPaper,
  ReceiptPrinterRoot,
  ReceiptPrinterScreen,
  ReceiptPrinterStatus,
  type ReceiptPrinterStage,
} from "@/registry/dahomey/persianlabs/ui/receipt-printer";

// PersianLabs' docs demo (receipt-printer-demo), in French, with a Dahomey product photo.
export default function Preview() {
  const [stage, setStage] = React.useState<ReceiptPrinterStage>("complete");
  const replay = async () => {
    setStage("processing");
    await new Promise((resolve) => setTimeout(resolve, 700));
    setStage("printing");
    await new Promise((resolve) => setTimeout(resolve, 2500));
    setStage("complete");
  };

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <ReceiptPrinterRoot stage={stage}>
        <ReceiptPrinterMachine>
          <ReceiptPrinterHeader>
            <ReceiptPrinterStatus>{stage === "processing" ? "Autorisation du paiement" : stage === "printing" ? "Impression du ticket" : "Commande validée"}</ReceiptPrinterStatus>
            <span className="relative z-10 font-mono text-[10px] tracking-[.18em] text-muted-foreground">CAISSE 01</span>
          </ReceiptPrinterHeader>
          <ReceiptPrinterScreen>PRÊT · 12:48</ReceiptPrinterScreen>
        </ReceiptPrinterMachine>
        {stage !== "processing" && (
          <ReceiptPrinterOutput>
            <ReceiptPrinterPaper>
              <div className="text-center">
                <p className="text-xs font-bold tracking-[.22em]">ATELIER LAGUNE</p>
                <p className="mt-1 text-[10px] text-[#6b6a63]">Merci d&apos;acheter local</p>
              </div>
              <div className="my-4 border-y border-dashed border-[#d6d3c8] py-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a fixed demo photo */}
                  <img src="/demo-media/objets/watch.webp" alt="Montre" className="size-11 rounded-sm bg-[#ece8dc] object-contain grayscale" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">Montre acier</p>
                    <p className="mt-1 text-[10px] text-[#6b6a63]">1 × 84 000 F CFA</p>
                  </div>
                  <span className="text-xs font-bold">84 000</span>
                </div>
              </div>
              <div className="space-y-1.5 text-[11px]">
                <p className="flex justify-between">
                  <span>Sous-total</span>
                  <span>84 000</span>
                </p>
                <p className="flex justify-between">
                  <span>Livraison</span>
                  <span>0</span>
                </p>
                <p className="flex justify-between">
                  <span>TVA</span>
                  <span>6 720</span>
                </p>
              </div>
              <div className="mt-4 flex items-end justify-between border-t-2 border-[#282722] pt-3">
                <span className="text-xs font-bold">TOTAL F CFA</span>
                <span className="text-xl font-black tracking-tight">90 720</span>
              </div>
              <p className="mt-5 text-center text-[9px] tracking-[.16em] text-[#6b6a63]">CARTE •••• 4242 · AUTOR. 803217</p>
              <div className="mt-4 h-8 bg-[repeating-linear-gradient(90deg,#282722_0_2px,transparent_2px_4px)]" />
            </ReceiptPrinterPaper>
          </ReceiptPrinterOutput>
        )}
      </ReceiptPrinterRoot>
      <Button variant="outline" size="sm" onClick={replay} disabled={stage !== "complete"}>
        {stage === "complete" ? "Rejouer le paiement" : "En cours…"}
      </Button>
    </div>
  );
}
