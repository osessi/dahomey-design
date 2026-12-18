/**
 * Input with Icon, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SearchIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../primitives/input-group";

export default function InputWithIconDemo() {
  return (
    <InputGroup className="max-w-xs">
      <InputGroupInput
        aria-label="Search"
        placeholder="Search..."
        type="search"
      />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  );
}
