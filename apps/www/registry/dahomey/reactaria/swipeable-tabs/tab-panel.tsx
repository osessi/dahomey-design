/**
 * Onglets à balayer, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {TabPanel as RACTabPanel, TabPanelProps, composeRenderProps} from 'react-aria-components';
import {tv} from '../ui/tv';
import {focusRing} from '../ui/utils';

const tabPanelStyles = tv({
  extend: focusRing,
  base: 'shrink-0 w-full snap-start snap-always box-border px-4 text-sm text-foreground'
});

export function TabPanel(props: TabPanelProps) {
  return (
    <RACTabPanel
      {...props}
      className={composeRenderProps(props.className, (className, renderProps) =>
        tabPanelStyles({...renderProps, className})
      )}
    />
  );
}
