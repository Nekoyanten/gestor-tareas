'use client';

import { Loaded } from '@/features/shared/Loaded';
import { DataSettings } from './DataSettings';

export function DataView() {
  return <Loaded>{(data, today) => <DataSettings data={data} today={today} />}</Loaded>;
}
