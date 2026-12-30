import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TaskSkeleton } from '@/components/ui/TaskSkeleton';
import { TasksView } from '@/features/tasks/TasksView';

export const metadata: Metadata = { title: 'Tareas' };

export default function TasksPage() {
  return (
    <>
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">Tareas</h1>
      <Suspense fallback={<TaskSkeleton />}>
        <TasksView />
      </Suspense>
    </>
  );
}
