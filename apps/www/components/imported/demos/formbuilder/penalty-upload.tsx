"use client";

/**
 * Envoi de fichier aux tirs au but demo, from Form Builder (https://www.shadcn-form.com).
 * Copyright (c) 2025 Hasan Harman. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { PenaltyUpload, type PenaltyUploadHandle } from "@/registry/dahomey/formbuilder/penalty-upload";

const sample = () => new File(["Bon pour accord."], "devis-atlantique-fret.pdf", { type: "application/pdf" });

export default function Demo() {
  const goal = React.useRef<PenaltyUploadHandle>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  React.useEffect(() => {
    goal.current?.add([sample()]);
  }, []);
  return (
    <div className="flex w-full justify-center">
      <PenaltyUpload ref={goal} value={files} onValueChange={setFiles} multiple />
    </div>
  );
}
