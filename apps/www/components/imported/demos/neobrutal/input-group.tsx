"use client";

/**
 * Input Group demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Search } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/dahomey/neobrutal/input-group";

export default function InputGroupDemo() {
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput aria-label="Search components" placeholder="Search components..." />
      <InputGroupAddon align="inline-end">
        <InputGroupText>⌘ K</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  );
}
