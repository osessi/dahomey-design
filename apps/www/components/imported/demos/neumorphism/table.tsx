"use client";

/**
 * Table demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/dahomey/neumorphism/table";

export default function Example() {
  return (
    <Table containerProps={{ role: "region", "aria-label": "Workspace projects", tabIndex: 0 }}>
      <TableCaption>Workspace projects</TableCaption>
      <TableHeader><TableRow><TableHead scope="col">Project</TableHead><TableHead scope="col">Seats</TableHead></TableRow></TableHeader>
      <TableBody><TableRow><TableCell>Atlas</TableCell><TableCell>12</TableCell></TableRow></TableBody>
    </Table>
  );
}