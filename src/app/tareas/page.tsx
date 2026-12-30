import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TaskSkeleton } from '@/components/TaskSkeleton';
import { TasksView } from '@/features/tasks/TasksView';

export const metadata: Metadata = { title: 'Tareas' };

export default function TasksPage() {
  return (
    <>
      <h1 className="text-[1.75rem] font-semibold">Tareas</h1>
      <Suspense fallback={<TaskSkeleton />}>
        <TasksView />
      </Suspense>
    </>
  );
}
