"use client";

/**
 * composer-mentions, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  Composer,
  ComposerActions,
  ComposerAttachButton,
  ComposerBar,
  ComposerInput,
  ComposerMenu,
  ComposerPersonItem,
  ComposerSend,
  ComposerToolbar,
  applyMention,
  useMentionMatches,
  type ComposerPerson,
} from "../elements/composer";

const PEOPLE: ComposerPerson[] = [
  { name: "Aïcha", role: "human" },
  { name: "Rédacteur", role: "agent" },
  { name: "Relecteur", role: "agent" },
  { name: "Koffi", role: "human" },
];

export function ComposerMentionsDemo() {
  const [value, setValue] = useState("Demande à @");
  const matches = useMentionMatches(value, PEOPLE);

  return (
    <div className="flex w-full max-w-lg flex-col">
      <div aria-hidden className="h-44" />
      <Composer>
        <ComposerMenu open={matches.length > 0}>
          {matches.map((person, i) => (
            <ComposerPersonItem
              key={person.name}
              person={person}
              active={i === 0}
              onClick={() => setValue(applyMention(value, person.name))}
            />
          ))}
        </ComposerMenu>
        <ComposerBar>
          <ComposerInput
            value={value}
            placeholder="Posez votre question"
            onChange={(event) => setValue(event.target.value)}
            onSubmit={() => {
              const person = matches[0];
              setValue(person ? applyMention(value, person.name) : "");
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
