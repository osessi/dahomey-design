"use client"

/**
 * Pavé numérique mécanique, from SynthKit (https://synthkit.dev).
 * Copyright (c) 2026 Cory Williams. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Key } from "./key"
import { Case } from "./case"

/* A numeric keypad on sculpt caps. Enter takes the one landmark colour. `onKey` gets the key's name. */
export function Keypad({ onKey }: { onKey?: (key: string) => void }) {
  return (
    <Case cols={4} rows={5} aria-label="Keypad">
      <Key at="1,1" profile="sculpt" legend="num" onClick={() => onKey?.("num")} />
      <Key at="2,1" profile="sculpt" legend="/" onClick={() => onKey?.("/")} />
      <Key at="3,1" profile="sculpt" legend="*" onClick={() => onKey?.("*")} />
      <Key at="4,1" profile="sculpt" legend="−" onClick={() => onKey?.("−")} />
      <Key at="1,2" profile="sculpt" legend="7" onClick={() => onKey?.("7")} />
      <Key at="2,2" profile="sculpt" legend="8" onClick={() => onKey?.("8")} />
      <Key at="3,2" profile="sculpt" legend="9" onClick={() => onKey?.("9")} />
      <Key at="4,2" span="1x2" profile="sculpt" legend="+" onClick={() => onKey?.("+")} />
      <Key at="1,3" profile="sculpt" legend="4" onClick={() => onKey?.("4")} />
      <Key at="2,3" profile="sculpt" legend="5" onClick={() => onKey?.("5")} />
      <Key at="3,3" profile="sculpt" legend="6" onClick={() => onKey?.("6")} />
      <Key at="1,4" profile="sculpt" legend="1" onClick={() => onKey?.("1")} />
      <Key at="2,4" profile="sculpt" legend="2" onClick={() => onKey?.("2")} />
      <Key at="3,4" profile="sculpt" legend="3" onClick={() => onKey?.("3")} />
      <Key at="4,4" span="1x2" profile="sculpt" legend="enter" onClick={() => onKey?.("enter")} color="brick" />
      <Key at="1,5" span="2x1" profile="sculpt" legend="0" onClick={() => onKey?.("0")} />
      <Key at="3,5" profile="sculpt" legend="." onClick={() => onKey?.(".")} />
    </Case>
  )
}
