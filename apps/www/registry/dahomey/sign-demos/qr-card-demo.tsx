"use client";

import { QrCard } from "@/components/dahomey/sign/qr-card";

export default function QrCardDemo() {
  return (
    <QrCard
      value="https://design.dahomey.dev/signature?code=EMG-7K4Q"
      title="Émargement · Matin"
      description="Scannez pour signer la feuille de présence du matin."
      code="EMG-7K4Q"
      filename="emargement-matin"
    />
  );
}
