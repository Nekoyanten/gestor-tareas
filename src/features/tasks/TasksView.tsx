'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loaded } from '@/features/shared/Loaded';
import { TaskBoard } from './TaskBoard';

const tab = 'inline-flex min-h-10 items-center rounded-full px-4 text-sm text-soft transition-colors hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:shadow-card';

/** `?ver=hechas` cambia la lista; `?abrir=` muestra el panel de una tarea. */
export function TasksView() {
  const router = useRouter();
  const params = useSearchParams();
  const view = params.get('ver') === 'hechas' ? 'hechas' : 'pendientes';
  const openId = params.get('abrir');
  return (
    <>
      <nav aria-label="Ver" className="mt-4 inline-flex gap-1 rounded-full bg-line/60 p-1">
        <Link href="/tareas" aria-current={view === 'pendientes' ? 'page' : undefined} className={tab}>Pendientes</Link>
        <Link href="/tareas?ver=hechas" aria-current={view === 'hechas' ? 'page' : undefined} className={tab}>Hechas</Link>
      </nav>
      <Loaded>
        {(data, today) => (
          <TaskBoard key={`${view} ${openId}`} tasks={data.tasks} skills={data.skills} view={view} today={today}
            openId={openId} onPanelClose={() => { if (openId) router.replace('/tareas'); }} />
        )}
      </Loaded>
    </>
  );
}
