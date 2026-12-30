'use client';

import type { ReactNode } from 'react';
import { dayProgress } from '@/domain/tasks';
import { browserZone, useStore, useToday } from '@/infra/hooks';
import { Loaded } from '@/features/shared/Loaded';
import { DayProgress } from './DayProgress';
import { formatLongDate } from '@/features/shared/format';
import { TaskBoard } from './TaskBoard';

/** `notice` va entre el título y las tareas. */
export function TodayView({ notice }: { notice?: ReactNode }) {
  const state = useStore();
  const today = useToday();
  const progress = state?.status === 'ready' && today ? dayProgress(state.data.tasks, today, browserZone()) : null;
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-[2rem] leading-tight font-bold tracking-tight">Hoy</h1>
          <p className="mt-0.5 text-soft first-letter:uppercase">{today ? formatLongDate(today) : '\u00a0'}</p>
        </div>
        {progress && progress.total > 0 && <DayProgress {...progress} />}
      </header>
      {notice}
      <Loaded>{(data, day) => <TaskBoard tasks={data.tasks} skills={data.skills} view="hoy" today={day} />}</Loaded>
    </>
  );
}
