'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loaded } from '@/components/Loaded';
import { TaskBoard } from './TaskBoard';

const tab = 'inline-flex min-h-11 items-center border-b-2 border-transparent text-soft hover:text-ink aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink';

export function TasksView() {
  const view = useSearchParams().get('ver') === 'hechas' ? 'hechas' : 'pendientes';
  return (
    <>
      <nav aria-label="Ver" className="mt-2 flex gap-6 border-b border-line">
        <Link href="/tareas" aria-current={view === 'pendientes' ? 'page' : undefined} className={tab}>Pendientes</Link>
        <Link href="/tareas?ver=hechas" aria-current={view === 'hechas' ? 'page' : undefined} className={tab}>Hechas</Link>
      </nav>
      <Loaded>{(data, today) => <TaskBoard key={view} tasks={data.tasks} view={view} today={today} />}</Loaded>
    </>
  );
}
