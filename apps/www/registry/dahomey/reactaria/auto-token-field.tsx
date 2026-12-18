"use client";

/**
 * Message à jetons automatiques, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {type TokenFieldSegment, TokenFieldValue} from 'react-aria-components/TokenField';
import {Token, TokenField, type TokenFieldProps} from './ui/token-field';

export class TokenizingFieldValue extends TokenFieldValue {
  tokenRegex: RegExp;

  constructor(tokens: TokenFieldSegment[], tokenRegex: RegExp) {
    super(tokens);
    this.tokenRegex = tokenRegex;
  }

  static tokenize(text: string, tokenRegex: RegExp): TokenFieldValue {
    let list = new this([], tokenRegex);
    let segments = list.tokenize(text);
    return new this(segments, tokenRegex);
  }

  createFieldValue(segments: TokenFieldSegment[]): this {
    let Constructor = this.constructor as new (
      tokens: TokenFieldSegment[],
      tokenRegex: RegExp
    ) => this;
    return new Constructor(segments, this.tokenRegex);
  }

  tokenize(text: string): TokenFieldSegment[] {
    if (text.length === 0) {
      return [{type: 'text', text}];
    }

    let tokenRegex = this.tokenRegex;
    tokenRegex.lastIndex = 0;

    let match: RegExpExecArray | null = null;
    let start = 0;
    let segments: TokenFieldSegment[] = [];
    while ((match = tokenRegex.exec(text))) {
      if (match.index > start) {
        segments.push({type: 'text', text: text.slice(start, match.index)});
      }
      segments.push({type: 'token', text: match[0]});
      start = match.index + match[0].length;
    }

    if (start < text.length) {
      segments.push({type: 'text', text: text.slice(start)});
    }

    return segments;
  }
}

/** The story's field: #tags and @mentions in the text become tokens as you type. */
export function AutoTokenField(args: Omit<TokenFieldProps, 'children'>) {
  return (
  <TokenField
    {...args}
    allowsNewlines
    defaultValue={TokenizingFieldValue.tokenize(
      'Dans ce message, les #mots-clés et les @mentions deviennent des jetons dès qu’on les tape.',
      /(?<=\s|^)[#@]\S+(?=\s)/g
    )}>
    {segment => <Token>{segment.text}</Token>}
  </TokenField>
  );
}
