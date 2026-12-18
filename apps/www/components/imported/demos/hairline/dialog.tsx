"use client";

/**
 * Dialog demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Dialog } from "@/registry/dahomey/hairline/dialog";
import "./_sounds";

import { stub } from "../stub";

const remove = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Dialog
  trigger={<button>Delete project</button>}
  title="Delete Northwind?"
  description="Its 14 pages and every deploy go with it."
  footer={({ close }) => <><button onClick={close}>Cancel</button><button onClick={remove}>Delete</button></>}
/>
    </div>
  );
}
