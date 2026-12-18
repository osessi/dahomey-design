"use client";

/**
 * Champ de texte riche demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { RichTextField } from "@/registry/dahomey/editorcn/templates/rich-text-field";
import { Button } from "@/components/dahomey/button";
import { text } from "./people";

const DESCRIPTION = { content: [{ content: [text("Une "), text("jarre en terre cuite", "bold"), text(" façonnée à la main à Sè, cuite au bois et polie à la pierre.")], type: "paragraph" }], type: "doc" };

export default function Demo() {
  const [value, setValue] = useState<JSONContent>(DESCRIPTION);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="mx-auto flex w-full max-w-md flex-col justify-center gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!JSON.stringify(value).includes('"text"')) {
          setError("Ajoutez une courte description.");
          return;
        }
        setSaved(true);
      }}
    >
      <RichTextField description="Affichée sur la fiche produit." error={error} label="Description" maxLength={280} onChange={(next) => { setValue(next); setError(undefined); setSaved(false); }} value={value} />
      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-xs text-muted-foreground" role="status">Description enregistrée</span>}
        <Button size="sm" type="submit">Enregistrer</Button>
      </div>
    </form>
  );
}
