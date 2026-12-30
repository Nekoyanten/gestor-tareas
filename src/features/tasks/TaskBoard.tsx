'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { LocalDate } from '@/domain/dates';
import { browserZone } from '@/lib/hooks';
import { updateTasks } from '@/lib/store';
import { addTask, editTask, formatDue, removeTask, setDone, toSections, type NewTask, type Task, type View } from './model';
import { QuickAdd } from './QuickAdd';
import { TaskPanel } from './TaskPanel';
import { TaskRow } from './TaskRow';

const empty: Record<View, string> = {
  hoy: 'Nada para hoy.',
  pendientes: 'No tienes tareas pendientes.',
  hechas: 'Aquí verás lo que completes en los últimos 14 días.',
};

/** Aplica el cambio o avisa que el navegador no pudo guardarlo. */
function save(change: (tasks: Task[]) => Task[]): boolean {
  const ok = updateTasks(change);
  if (!ok) toast.error('No pudimos guardar en este navegador. Puede que no quede espacio.', { id: 'guardar', duration: 10_000 });
  return ok;
}

export function TaskBoard({ tasks, view, today }: { tasks: Task[]; view: View; today: LocalDate }) {
  const [open, setOpen] = useState<Task | null>(null);
  const sections = toSections(tasks, view, today, browserZone());
  const shown = sections.flatMap((s) => s.tasks);
  const allDone = view === 'hoy' && shown.length > 0 && shown.every((t) => t.completedAt);

  const add = (task: NewTask) => {
    const ok = save((all) => addTask(all, task, new Date()));
    if (ok && view === 'hoy' && (task.due === null || task.due > today)) {
      toast.success(task.due ? `Guardada para ${formatDue(task.due, today)}` : 'Guardada sin fecha');
    }
    return ok;
  };

  const toggle = (id: string, done: boolean) => {
    if (!save((all) => setDone(all, id, done, new Date()))) return;
    if (done) toast.success('Hecha', { id, duration: 5000, action: { label: 'Deshacer', onClick: () => toggle(id, false) } });
    else toast.dismiss(id);
  };

  const remove = (id: string) => {
    if (!save((all) => removeTask(all, id))) return;
    setOpen(null);
    toast.success('Tarea eliminada', { id });
  };

  return (
    <>
      {view !== 'hechas' && (
        <QuickAdd today={today} defaultChoice={view === 'hoy' ? 'hoy' : 'nunca'} autoFocus={shown.length === 0} onAdd={add} />
      )}
      {allDone && <p className="mt-8 text-lg font-semibold">Terminaste lo de hoy.</p>}
      {sections.length === 0 && <p className="mt-8 text-soft">{empty[view]}</p>}
      {sections.map((section) => (
        <section key={section.title} aria-label={section.title || 'Tareas hechas'} className="mt-8">
          {section.title && <h2 className="text-lg font-semibold">{section.title}</h2>}
          <ul className="mt-1">
            {section.tasks.map((task) => (
              <TaskRow key={task.id} task={task} today={today} showDue={section.title !== 'Hoy'}
                onToggle={() => toggle(task.id, !task.completedAt)} onOpen={() => setOpen(task)} />
            ))}
          </ul>
        </section>
      ))}
      {open && (
        <TaskPanel key={open.id} task={open} today={today} onSave={(patch) => save((all) => editTask(all, open.id, patch))}
          onClose={() => setOpen(null)} onDelete={() => remove(open.id)} />
      )}
    </>
  );
}
