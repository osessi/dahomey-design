/**
 * Onglets à balayer, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {TabList as RACTabList, TabListProps, composeRenderProps} from 'react-aria-components';
import {tv} from '../ui/tv';

const tabListStyles = tv({
  base: 'flex gap-1',
  variants: {
    orientation: {
      horizontal: 'flex-row',
      vertical: 'flex-col items-start'
    }
  }
});

export function TabList<T extends object>(props: TabListProps<T>) {
  return (
    <RACTabList
      {...props}
      className={composeRenderProps(props.className, (className, renderProps) =>
        tabListStyles({...renderProps, className})
      )}
    />
  );
}
