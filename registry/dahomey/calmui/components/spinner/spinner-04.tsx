/**
 * Spinner in Input Group, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../primitives/input-group";
import { Spinner } from "../../primitives/spinner";

const SpinnerInputGroupDemo = () => (
  <div className="flex w-full max-w-xs flex-col gap-4">
    <InputGroup>
      <InputGroupInput aria-label="Search" placeholder="Searching..." />
      <InputGroupAddon align="inline-end">
        <Spinner />
      </InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupInput aria-label="Username" defaultValue="nokoue" />
      <InputGroupAddon align="inline-end">
        <Spinner />
        Checking
      </InputGroupAddon>
    </InputGroup>
  </div>
);

export default SpinnerInputGroupDemo;
