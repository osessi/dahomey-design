"use client";

/**
 * composer-slash, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  BookOpenIcon,
  GitBranchIcon,
  SearchIcon,
  SparklesIcon,
} from "lucide-react";
import {
  Composer,
  ComposerActions,
  ComposerAttachButton,
  ComposerBar,
  ComposerCommandItem,
  ComposerInput,
  ComposerMenu,
  ComposerSend,
  ComposerToolbar,
  useSlashMatches,
  type ComposerCommand,
} from "../elements/composer";

const COMMANDS: ComposerCommand[] = [
  { name: "relire", description: "Relire les modifications en cours", icon: SearchIcon },
  { name: "expliquer", description: "Expliquer la sélection", icon: BookOpenIcon },
  { name: "branche", description: "Ouvrir une nouvelle branche", icon: GitBranchIcon },
  { name: "ameliorer", description: "Proposer des améliorations", icon: SparklesIcon },
];

export function ComposerSlashDemo() {
  const [value, setValue] = useState("/");
  const matches = useSlashMatches(value, COMMANDS);

  return (
    <div className="flex w-full max-w-lg flex-col">
      <div aria-hidden className="h-44" />
      <Composer>
        <ComposerMenu open={matches.length > 0}>
          {matches.map((command, i) => (
            <ComposerCommandItem
              key={command.name}
              command={command}
              active={i === 0}
              onClick={() => setValue(`/${command.name} `)}
            />
          ))}
        </ComposerMenu>
        <ComposerBar>
          <ComposerInput
            value={value}
            placeholder="Posez votre question"
            onChange={(event) => setValue(event.target.value)}
            onSubmit={() => {
              const command = matches[0];
              setValue(command ? `/${command.name} ` : "");
            }}
          />
          <ComposerToolbar>
            <ComposerActions>
              <ComposerAttachButton onClick={() => undefined} />
            </ComposerActions>
            <ComposerActions>
              <ComposerSend
                streaming={false}
                idle={value.length === 0}
                onClick={() => setValue("")}
              />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}
