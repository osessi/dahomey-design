"use client";

/**
 * Card demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import { Button } from "@/registry/dahomey/neobrutal/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/dahomey/neobrutal/card";
import { Input } from "@/registry/dahomey/neobrutal/input";
import { Label } from "@/registry/dahomey/neobrutal/label";

export default function CardDemo() {
  const [message, setMessage] = useState("");

  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setMessage("Demo submitted locally. No sign-in request was sent.");
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>Enter your email below to login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  className="ml-auto inline-block cursor-pointer text-sm underline-offset-4 hover:underline"
                  onClick={() => setMessage("Reset selected in this demo. No email was sent.")}
                >
                  Forgot your password?
                </button>
              </div>
              <Input id="password" type="password" autoComplete="current-password" required />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full">
            Login
          </Button>
          <Button
            type="button"
            variant="neutral"
            className="w-full"
            onClick={() =>
              setMessage("Single sign-on selected in this demo. No authentication was started.")
            }
          >
            Login with single sign-on
          </Button>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              className="cursor-pointer underline underline-offset-4"
              onClick={() => setMessage("Sign-up selected in this demo. No account was created.")}
            >
              Sign up
            </button>
          </div>
          <output className="block min-h-5 text-center text-sm" aria-live="polite">
            {message}
          </output>
        </CardFooter>
      </Card>
    </form>
  );
}
