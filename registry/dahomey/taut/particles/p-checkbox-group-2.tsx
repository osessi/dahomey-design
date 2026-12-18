/**
 * p-checkbox-group-2, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Checkbox } from "../ui/checkbox";
import { CheckboxGroup } from "../ui/checkbox-group";

const permissions = [
  { label: "Read repositories", value: "read" },
  { label: "Write deployments", value: "write" },
  { label: "Manage billing", value: "billing" },
];

export default function Particle() {
  return (
    <CheckboxGroup
      allValues={permissions.map((item) => item.value)}
      defaultValue={["read"]}
    >
      <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-foreground text-sm leading-5">
        <Checkbox parent />
        Workspace permissions
      </label>
      {permissions.map((permission) => (
        <label
          className="inline-flex cursor-pointer select-none items-center gap-2.5 text-foreground text-sm leading-5"
          key={permission.value}
        >
          <Checkbox value={permission.value} />
          {permission.label}
        </label>
      ))}
    </CheckboxGroup>
  );
}
