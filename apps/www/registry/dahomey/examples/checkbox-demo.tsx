"use client";

import * as React from "react";
import { Checkbox } from "@/registry/dahomey/ui/checkbox";
import { Label } from "@/registry/dahomey/ui/label";

const TOPICS = ["Nouvelles versions", "Nouveaux composants", "Lettre mensuelle"];

export default function CheckboxDemo() {
  const [picked, setPicked] = React.useState<string[]>(["Nouvelles versions"]);
  const all = picked.length === TOPICS.length;
  const some = picked.length > 0 && !all;

  return (
    <div className="grid gap-4">
      <Label>
        <Checkbox checked={all} indeterminate={some} onCheckedChange={(on) => setPicked(on ? TOPICS : [])} />
        M’écrire au sujet de
      </Label>
      <div className="grid gap-3 pl-7">
        {TOPICS.map((topic) => (
          <Label key={topic} className="font-normal text-muted-foreground has-data-checked:text-foreground">
            <Checkbox
              checked={picked.includes(topic)}
              onCheckedChange={(on) => setPicked((p) => (on ? [...p, topic] : p.filter((t) => t !== topic)))}
            />
            {topic}
          </Label>
        ))}
      </div>
      <Label>
        <Checkbox disabled /> Option indisponible
      </Label>
    </div>
  );
}
