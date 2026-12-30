'use client';

import { Loaded } from '@/components/Loaded';
import { formatLongDate } from './model';
import { TaskBoard } from './TaskBoard';

export function TodayView() {
  return (
    <Loaded>
      {(data, today) => (
        <>
          <p className="text-soft">{formatLongDate(today)}</p>
          <TaskBoard tasks={data.tasks} view="hoy" today={today} />
        </>
      )}
    </Loaded>
  );
}
