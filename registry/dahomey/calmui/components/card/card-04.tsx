/**
 * Card with Form, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/components/dahomey/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/dahomey/card";
import { Field, FieldGroup, FieldLabel } from "../../primitives/field";
import { Input } from "@/components/dahomey/input";

export default function CardFormDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in to your account</CardTitle>
        <CardDescription>
          Enter your email and password to continue.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="card-login-form">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="card-login-email">Email</FieldLabel>
              <Input
                autoComplete="email"
                id="card-login-email"
                placeholder="you@example.com"
                required
                type="email"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="card-login-password">Password</FieldLabel>
              <Input
                autoComplete="current-password"
                id="card-login-password"
                required
                type="password"
              />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Button className="w-full" form="card-login-form" type="submit">
          Sign in
        </Button>
      </CardFooter>
    </Card>
  );
}
