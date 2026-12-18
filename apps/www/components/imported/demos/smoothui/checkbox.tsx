"use client";

/**
 * Checkbox demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Checkbox from "@/registry/dahomey/smoothui/checkbox";
import { useState } from "react";

const CheckedDemo = () => {
  const [checked, setChecked] = useState(false);

  return (
    <div className="flex items-center justify-center p-8">
      <div className="flex items-center gap-3">
        <Checkbox checked={checked} id="terms" onCheckedChange={setChecked} />
        <label
          className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          htmlFor="terms"
        >
          Accept terms and conditions
        </label>
      </div>
    </div>
  );
};

const IndeterminateDemo = () => {
  const [checked, setChecked] = useState(false);
  const [indeterminate, setIndeterminate] = useState(true);

  return (
    <div className="flex items-center justify-center p-8">
      <div className="flex items-center gap-3">
        <Checkbox
          checked={checked}
          id="indeterminate"
          indeterminate={indeterminate}
          onCheckedChange={(next) => {
            setIndeterminate(false);
            setChecked(next);
          }}
        />
        <label
          className="font-medium text-sm leading-none"
          htmlFor="indeterminate"
        >
          Select all
        </label>
      </div>
    </div>
  );
};

const DisabledDemo = () => (
  <div className="flex items-center justify-center p-8">
    <div className="flex items-center gap-3">
      <Checkbox checked={false} disabled id="disabled" />
      <label
        className="font-medium text-sm leading-none opacity-50"
        htmlFor="disabled"
      >
        Notifications
      </label>
    </div>
  </div>
);

export const demoScenes = {
  Disabled: DisabledDemo,
  Features: CheckedDemo,
  Indeterminate: IndeterminateDemo,
};

export default function CheckboxDemo() {
  return <CheckedDemo />;
}
