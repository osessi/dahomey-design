"use client";

/**
 * Float Input demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import FloatInput from "@/registry/dahomey/smoothui/float-input";
import { Lock, Mail, User } from "lucide-react";
import { useState } from "react";

const EmailDemo = () => {
  const [email, setEmail] = useState("");

  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <FloatInput
          icon={<Mail className="h-4 w-4 text-muted-foreground" />}
          label="Email Address"
          onChange={setEmail}
          placeholder="Enter your email"
          value={email}
        />
      </div>
    </div>
  );
};

const UsernameDemo = () => {
  const [username, setUsername] = useState("");

  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <FloatInput
          icon={<User className="h-4 w-4 text-muted-foreground" />}
          label="Username"
          onChange={setUsername}
          placeholder="Choose a username"
          value={username}
        />
      </div>
    </div>
  );
};

const PasswordDemo = () => {
  const [password, setPassword] = useState("");

  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <FloatInput
          icon={<Lock className="h-4 w-4 text-muted-foreground" />}
          label="Password"
          onChange={setPassword}
          placeholder="Enter your password"
          value={password}
        />
      </div>
    </div>
  );
};

export const demoScenes = {
  Email: EmailDemo,
  Features: EmailDemo,
  Password: PasswordDemo,
  Username: UsernameDemo,
};

export default function FloatInputDemo() {
  return <EmailDemo />;
}
