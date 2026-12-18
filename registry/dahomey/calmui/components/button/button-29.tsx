/**
 * Button Group, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";
import { ButtonGroup } from "../../primitives/button-group";

const ButtonGroupDemo = () => (
  <ButtonGroup aria-label="Message actions">
    <Button variant="outline">Archive</Button>
    <Button variant="outline">Report</Button>
    <Button variant="outline">Snooze</Button>
  </ButtonGroup>
);

export default ButtonGroupDemo;
