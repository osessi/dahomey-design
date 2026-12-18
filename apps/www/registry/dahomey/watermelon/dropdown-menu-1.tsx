/**
 * Menu de compte, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from '@/components/dahomey/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu';
import { User as FaUser, Bell as FaBell, Lock as FaLock, LogOut as FaSignOutAlt, Settings as FaCog } from "lucide-react";

const DropdownMenu1 = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Open Panel</Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="sm:w-64 w-60 space-y-1" align='center' >
        <div className="px-2">
          <p className="text-sm font-medium">Dashboard</p>
          <p className="text-muted-foreground text-xs">
            Manage your preferences
          </p>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem className="flex items-center gap-2 rounded-md">
          <FaUser size="1em" className="text-sm" />
          <span>Account</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="flex items-center gap-2 rounded-md">
          <FaBell size="1em" className="text-sm" />
          <span>Notifications</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="flex items-center gap-2 rounded-md">
          <FaLock size="1em" className="text-sm" />
          <span>Privacy</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="flex items-center gap-2 rounded-md">
          <FaCog size="1em" className="text-sm" />
          <span>Preferences</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem className="text-destructive flex items-center gap-2 rounded-md" variant='destructive'>
          <FaSignOutAlt size="1em" className="text-sm" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default DropdownMenu1;
