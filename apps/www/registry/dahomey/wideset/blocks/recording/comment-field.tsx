'use client';

/**
 * Recording, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SendIcon } from "../../lib/icons";
import { TextInput } from '../../ui/text-input/TextInput';
import { type FormEvent, useState } from 'react';

import { mariam } from './data';
import { formatClock } from './format';
import { PersonAvatar } from './person-avatar';

type CommentFieldProps = {
  /** The moment of the call a comment sent now refers to. */
  at: number;
  onComment: (text: string) => void;
};

/**
 * The one-line field for a comment at the moment the call is at, which its placeholder names:
 * Enter (or the arrow) sends it, and nothing is sent while it is empty.
 */
export function CommentField({ at, onComment }: CommentFieldProps) {
  const [text, setText] = useState('');

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    onComment(text.trim());
    setText('');
  };

  return (
    <form onSubmit={send} className="gap-ws-5 flex items-center">
      <PersonAvatar
        size="sm"
        name={mariam.name}
        initials={mariam.initials}
        color={mariam.color}
        aria-hidden
      />
      <TextInput
        size="sm"
        className="min-w-0 flex-1"
        value={text}
        onChange={(event) => setText(event.target.value)}
      >
        <TextInput.Input
          placeholder={`Comment at ${formatClock(at)}`}
          aria-label={`Comment at ${formatClock(at)}`}
        />
        <TextInput.Suffix inner>
          <TextInput.IconButton
            type="submit"
            icon={SendIcon}
            aria-label="Send comment"
            disabled={!text.trim()}
          />
        </TextInput.Suffix>
      </TextInput>
    </form>
  );
}
