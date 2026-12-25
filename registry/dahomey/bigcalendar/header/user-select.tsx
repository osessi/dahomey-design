/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useCalendar } from "../contexts/calendar-context";

import { AvatarGroup } from "../ui/avatar-group";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export function UserSelect() {
  const { users, selectedUserId, setSelectedUserId, t } = useCalendar();

  return (
    <Select value={selectedUserId} onValueChange={setSelectedUserId}>
      <SelectTrigger aria-label={t.person} className="min-w-0 flex-1 @3xl:w-56">
        <SelectValue />
      </SelectTrigger>

      <SelectContent align="end">
        <SelectItem value="all">
          <div className="flex items-center gap-1">
            <AvatarGroup max={2}>
              {users.map(user => (
                <Avatar key={user.id} className="size-6 text-[10px]">
                  <AvatarImage src={user.picturePath ?? undefined} alt="" />
                  <AvatarFallback className="text-[10px]">{user.name[0]}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            {t.everyone}
          </div>
        </SelectItem>

        {users.map(user => (
          <SelectItem key={user.id} value={user.id} className="flex-1">
            <div className="flex items-center gap-2">
              <Avatar className="size-6">
                <AvatarImage src={user.picturePath ?? undefined} alt="" />
                <AvatarFallback className="text-[10px]">{user.name[0]}</AvatarFallback>
              </Avatar>

              <p className="truncate">{user.name}</p>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
