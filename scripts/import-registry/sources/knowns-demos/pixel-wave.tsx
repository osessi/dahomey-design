"use client";

import { useState } from "react";
import { Button } from "@/components/ui/knowns/button";
import { PixelWave } from "@/components/ui/knowns/pixel-wave/pixel-wave";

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
