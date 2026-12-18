'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronDownIcon } from "../../lib/icons";
import { Button } from '../../ui/button/Button';
import { DropdownMenu } from '../../ui/dropdown/DropdownMenu';
import { ListItem } from '../../ui/list-item/ListItem';
import { useState } from 'react';

import { MenuChoice } from './menu-choice';
import type { Model } from './model';

type ModelMenuProps = {
  models: Model[];
  efforts: string[];
  defaultModel?: string;
  defaultEffort?: string;
};

/**
 * The model answering and how hard it thinks, as the bordered button of the AI chat starting
 * point's model switcher, here in the composer, with the chevron of a control that opens a list.
 * It says both ("Tandem Pro · High") and opens a menu of the two choices: the models with a line
 * on what each is for, then the effort. It holds its own state: nothing else depends on it.
 */
export function ModelMenu({
  models,
  efforts,
  defaultModel = models[0].id,
  defaultEffort = efforts[efforts.length - 1],
}: ModelMenuProps) {
  const [model, setModel] = useState(defaultModel);
  const [effort, setEffort] = useState(defaultEffort);
  const { name } = models.find((item) => item.id === model) ?? models[0];

  return (
    <DropdownMenu>
      <DropdownMenu.Trigger {...{ asChild: true }}>
        <Button
          variant="secondary"
          preset="border"
          size="sm"
          aria-label={`Model: ${name}, ${effort.toLowerCase()} effort`}
        >
          {`${name} · ${effort}`}
          <Button.Icon icon={ChevronDownIcon} />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content side="top" align="end" className="ws-block-utility w-[16rem]">
        <DropdownMenu.Label>Model</DropdownMenu.Label>
        <DropdownMenu.RadioGroup aria-label="Model" value={model} onValueChange={setModel}>
          {models.map((item) => (
            <MenuChoice key={item.id} value={item.id}>
              <ListItem.Content>
                <ListItem.Label>{item.name}</ListItem.Label>
                <ListItem.Description>{item.note}</ListItem.Description>
              </ListItem.Content>
            </MenuChoice>
          ))}
        </DropdownMenu.RadioGroup>
        <DropdownMenu.Separator />
        <DropdownMenu.Label>Effort</DropdownMenu.Label>
        <DropdownMenu.RadioGroup aria-label="Effort" value={effort} onValueChange={setEffort}>
          {efforts.map((item) => (
            <MenuChoice key={item} value={item}>
              <ListItem.Content>
                <ListItem.Label>{item}</ListItem.Label>
              </ListItem.Content>
            </MenuChoice>
          ))}
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
