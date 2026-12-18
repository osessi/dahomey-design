"use client";

/**
 * Mot de passe à afficher demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { Form } from "@/registry/dahomey/vipui/ui/form";
import { PasswordField } from "@/registry/dahomey/vipui/ui/password-field";

function PasswordFieldDemo() {
  const [password, setPassword] = useState("");

  return (
    <Form
      className="w-full max-w-sm gap-4"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <PasswordField
        label="New password"
        name="new-password"
        autoComplete="new-password"
        description="Use 8 or more characters."
        placeholder="Choose a password"
        value={password}
        onChange={setPassword}
        isRequired
        minLength={8}
      />
      <Button type="submit">Check password</Button>
    </Form>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Mot de passe à afficher</h2>
      <PasswordFieldDemo />
    </>
  );
}
