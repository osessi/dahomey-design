/**
 * Split Button, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/dahomey/button";
import { ButtonGroup } from "../../primitives/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../primitives/dropdown-menu";

const SplitButtonDemo = () => (
  <ButtonGroup>
    <Button variant="outline">Save</Button>
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button aria-label="More save options" size="icon" variant="outline" />
        }
      >
        <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
        <DropdownMenuItem>Save as template</DropdownMenuItem>
        <DropdownMenuItem>Save and publish</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </ButtonGroup>
);

export default SplitButtonDemo;
