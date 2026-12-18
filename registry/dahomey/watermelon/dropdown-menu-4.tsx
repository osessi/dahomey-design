'use client';

/**
 * Menu d'actions détaillées, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SquarePen as FaRegEdit, Copy as FaRegCopy, Star as FaRegStar, Trash2 as FaTrashAlt } from "lucide-react";

import { Button } from '@/components/dahomey/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu';

const DropdownMenu4 = () => {
  return (
    <div >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="rounded-lg">
            Options
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="start"
          className="bg-popover w-56 rounded-lg border p-1"
        >
          <DropdownMenuItem className="flex cursor-pointer items-center gap-3 rounded-lg p-2">
            <FaRegEdit size="1em" className="text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">Edit</span>
              <span className="text-muted-foreground text-xs">
                Modify details
              </span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem className="flex cursor-pointer items-center gap-3 rounded-lg p-2">
            <FaRegCopy size="1em" className="text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">Duplicate</span>
              <span className="text-muted-foreground text-xs">
                Create a copy
              </span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem className="flex cursor-pointer items-center gap-3 rounded-lg p-2">
            <FaRegStar size="1em" className="text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">Favorite</span>
              <span className="text-muted-foreground text-xs">
                Pin for quick access
              </span>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="my-1" />

          <DropdownMenuItem className="text-destructive flex cursor-pointer items-center gap-3 rounded-lg p-2" variant='destructive'>
            <FaTrashAlt size="1em" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">Delete</span>
              <span className="text-xs opacity-70">Permanently remove</span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default DropdownMenu4;
