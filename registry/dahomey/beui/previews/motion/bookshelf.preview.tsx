"use client";

/**
 * Bookshelf, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Bookshelf, type BookshelfBook } from "../../motion/bookshelf";
import { Switch } from "../../motion/switch";

const BOOKS: BookshelfBook[] = [
  { id: "walden", title: "Le Fleuve lent", author: "Ama Dossou", color: "#5b6248", thickness: 38 },
  { id: "meditations", title: "Carnets du soir", author: "Koffi Mensah", color: "#2f3a4a", thickness: 34 },
  { id: "art-of-war", title: "L'Art du détour", author: "Sènan Adjovi", color: "#b5452f", thickness: 28 },
  { id: "middlemarch", title: "La Maison des vents", author: "Aïcha Bello", color: "#e3d7b8", thickness: 52 },
  { id: "moby-dick", title: "Mer de sel", author: "Yao Kpodo", color: "#1f4e79", thickness: 48 },
  { id: "frankenstein", title: "Le Veilleur", author: "Nadia Houngbo", color: "#3b3b3b", thickness: 36 },
  { id: "the-prince", title: "Le Conseiller", author: "Idrissa Bah", color: "#a4553a", thickness: 30 },
  { id: "leaves-of-grass", title: "Herbes hautes", author: "Fifamè Agossa", color: "#3f6b4f", thickness: 42 },
  { id: "on-liberty", title: "Libres", author: "Codjo Ahouandjinou", color: "#8a8174", thickness: 32 },
  { id: "the-odyssey", title: "Le Long Retour", author: "Mawusi Ekué", color: "#7a3b2e", thickness: 46 },
];

export function BookshelfPreview() {
  const [sound, setSound] = useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-3 p-6">
      <Bookshelf
        books={BOOKS}
        defaultValue="middlemarch"
        sound={sound}
        className="w-full"
      />
      <p className="text-xs text-muted-foreground">
        Click a book to pull it out. Arrow keys browse the shelf.
      </p>
      <Switch
        checked={sound}
        onCheckedChange={setSound}
        label="Sound"
        className="origin-center scale-[0.85] [&_label]:text-sm"
      />
    </div>
  );
}
