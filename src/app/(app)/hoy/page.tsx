import type { Metadata } from 'next';
import { formatLongDate } from '@/features/tasks/model';
import { getToday } from '@/features/tasks/queries';
import { TaskBoard } from '@/features/tasks/TaskBoard';

export const metadata: Metadata = { title: 'Hoy' };

export default async function TodayPage() {
  const { tasks, today } = await getToday();
  return (
    <>
      <h1 className="text-[1.75rem] font-semibold">Hoy</h1>
      <p className="text-soft">{formatLongDate(today)}</p>
      <TaskBoard tasks={tasks} view="hoy" today={today} />
    </>
  );
}
