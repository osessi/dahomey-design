"use client";

/**
 * Input Group demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Input from "@/registry/dahomey/smoothui/input";
import InputGroup, {
  InputGroupAddon,
  InputGroupText,
} from "@/registry/dahomey/smoothui/input-group";

const FeaturesDemo = () => (
  <div className="flex w-full max-w-sm flex-col gap-4 p-8">
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText>$</InputGroupText>
      </InputGroupAddon>
      <Input aria-label="Amount" placeholder="0.00" />
    </InputGroup>
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <Input aria-label="Domain" placeholder="smoothui.dev" />
      <InputGroupAddon align="end">
        <InputGroupText>/docs</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  </div>
);

export const demoScenes = {
  Features: FeaturesDemo,
};

export default function InputGroupDemo() {
  return <FeaturesDemo />;
}
