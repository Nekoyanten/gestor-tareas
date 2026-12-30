'use client';

import { Loaded } from '@/components/Loaded';
import { DataSettings } from './DataSettings';

export function DataView() {
  return <Loaded>{(data, today) => <DataSettings data={data} today={today} />}</Loaded>;
}
