"use client";

/**
 * Pixel Wave demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Button } from "@/registry/dahomey/knowns/button";
import { PixelWave } from "@/registry/dahomey/knowns/pixel-wave/pixel-wave";

export default function Demo() {
  const [done, setDone] = useState(false);
  return (
    <PixelWave view={done ? "passed" : "ready"} tone="accent" className="w-[400px] rounded-xl">
      <div className="grid gap-4 rounded-xl bg-card p-6">
        {done ? (
          <>
            <div>
              <p className="font-mono text-xs text-muted-foreground">Suite de tests · 2 min 14 s</p>
              <p className="mt-1 text-lg font-semibold">412 tests réussis</p>
              <p className="text-sm text-muted-foreground">Aucun échec, 3 tests ignorés.</p>
            </div>
            <Button variant="secondary" onClick={() => setDone(false)}>
              Relancer
            </Button>
          </>
        ) : (
          <>
            <div>
              <p className="font-mono text-xs text-muted-foreground">Suite de tests · branche main</p>
              <p className="mt-1 text-lg font-semibold">Prête à lancer</p>
              <p className="text-sm text-muted-foreground">412 tests, environ deux minutes.</p>
            </div>
            <Button onClick={() => setDone(true)}>Lancer la suite</Button>
          </>
        )}
      </div>
    </PixelWave>
  );
}
