import type { Metadata } from 'next';
import Link from 'next/link';
import { getDone, getPending } from '@/features/tasks/queries';
import { TaskBoard } from '@/features/tasks/TaskBoard';

export const metadata: Metadata = { title: 'Tareas' };

const tab = 'inline-flex min-h-11 items-center border-b-2 border-transparent text-soft hover:text-ink aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink';

export default async function TasksPage({ searchParams }: PageProps<'/tareas'>) {
  const done = (await searchParams).ver === 'hechas';
  const { tasks, today } = await (done ? getDone() : getPending());
  return (
    <>
      <h1 className="text-[1.75rem] font-semibold">Tareas</h1>
      <nav aria-label="Ver" className="mt-2 flex gap-6 border-b border-line">
        <Link href="/tareas" aria-current={done ? undefined : 'page'} className={tab}>Pendientes</Link>
        <Link href="/tareas?ver=hechas" aria-current={done ? 'page' : undefined} className={tab}>Hechas</Link>
      </nav>
      <TaskBoard key={done ? 'hechas' : 'pendientes'} tasks={tasks} view={done ? 'hechas' : 'pendientes'} today={today} />
    </>
  );
}
