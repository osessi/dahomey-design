/**
 * Carte de partage de profil, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar } from "./avatar";
import { Badge } from "./badge";

export interface ProfileProps {
  name: string;
  role: string;
  bio: string;
  avatar?: string;
  website: string;
}

export const Profile = ({ name, role, bio, avatar, website }: ProfileProps) => (
  <div
    style={{
      alignItems: "center",
      backgroundColor: "#18181b",
      color: "#fafafa",
      display: "flex",
      gap: "64px",
      height: "100%",
      padding: "80px",
      width: "100%",
    }}
  >
    <Avatar
      background="#f43f5e"
      name={name}
      size={300}
      src={avatar}
      style={{ border: "4px solid rgba(250,250,250,0.15)", fontSize: "120px" }}
    />

    <div style={{ display: "flex", flex: 1, flexDirection: "column" }}>
      <div
        style={{
          display: "block",
          fontSize: "72px",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineClamp: 1,
          lineHeight: 1.05,
        }}
      >
        {name}
      </div>
      <div
        style={{
          color: "#f43f5e",
          display: "block",
          fontSize: "34px",
          fontWeight: 600,
          lineClamp: 2,
          marginTop: "12px",
          wordBreak: "break-word",
        }}
      >
        {role}
      </div>
      <div
        style={{
          color: "#a1a1aa",
          display: "block",
          fontSize: "28px",
          lineClamp: 4,
          lineHeight: 1.4,
          marginTop: "24px",
          maxWidth: "560px",
          wordBreak: "break-word",
        }}
      >
        {bio}
      </div>
      <Badge
        background="rgba(250,250,250,0.06)"
        borderColor="rgba(250,250,250,0.12)"
        color="#d4d4d8"
        style={{
          alignSelf: "flex-start",
          fontWeight: 500,
          marginTop: "32px",
          padding: "10px 24px",
        }}
      >
        {website}
      </Badge>
    </div>
  </div>
);
