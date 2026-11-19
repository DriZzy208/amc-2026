import { Redirect, type Href } from 'expo-router';

import { TABS } from '@/shared/config/tabs';

// Entry point: open the first tab.
export default function Index() {
  return <Redirect href={`/${TABS[0].route}` as Href} />;
}
