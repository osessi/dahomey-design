"use client";

/**
 * Envoi de fichier au basket demo, from Form Builder (https://www.shadcn-form.com).
 * Copyright (c) 2025 Hasan Harman. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { BasketballUpload, type BasketballUploadHandle } from "@/registry/dahomey/formbuilder/basketball-upload";

const sample = () => new File(["Bon pour accord."], "devis-atlantique-fret.pdf", { type: "application/pdf" });

export default function Demo() {
  const hoop = React.useRef<BasketballUploadHandle>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  React.useEffect(() => {
    hoop.current?.add([sample()]);
  }, []);
  return (
    <div className="flex w-full justify-center">
      <BasketballUpload ref={hoop} value={files} onValueChange={setFiles} multiple />
    </div>
  );
}
