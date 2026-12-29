'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic, useState } from 'react';
import { toast } from 'sonner';
import type { LocalDate } from '@/domain/dates';
import { fail, type Failure, type Result } from '@/lib/result';
import { createTask, deleteTask, setTaskDone, updateTask } from './actions';
import { applyChange, formatDue, toSections, type Change, type Task, type TaskPatch, type View } from './model';
import { QuickAdd, saveDraft } from './QuickAdd';
import type { NewTask } from './schema';
import { TaskPanel } from './TaskPanel';
import { TaskRow } from './TaskRow';

const empty: Record<View, string> = {
  hoy: 'Nada para hoy.',
  pendientes: 'No tienes tareas pendientes.',
  hechas: 'Aquí verás lo que completes en los últimos 14 días.',
};

export function TaskBoard({ tasks, view, today }: { tasks: Task[]; view: View; today: LocalDate }) {
  const router = useRouter();
  const [shown, change] = useOptimistic(tasks, applyChange);
  const [open, setOpen] = useState<Task | null>(null);
  const sections = toSections(shown, view, today);
  const allDone = view === 'hoy' && shown.length > 0 && shown.every((t) => t.done);

  /** Muestra el cambio al instante. Si el servidor falla, la lista vuelve sola a como estaba. */
  const commit = (next: Change, action: () => Promise<Result>) =>
    new Promise<Result>((resolve) => {
      startTransition(async () => {
        change(next);
        const result = await action().catch(() => fail('unavailable'));
        if (!result.ok && result.code === 'unauthenticated') router.push('/entrar');
        resolve(result);
      });
    });

  const showError = (id: string, { message, code }: Failure, retry: () => void) =>
    toast.error(message, {
      id,
      duration: 10_000,
      action: code === 'unavailable' ? { label: 'Reintentar', onClick: retry } : undefined,
    });

  const add = async ({ id, title, due }: NewTask) => {
    toast.dismiss(id);
    const result = await commit({ type: 'put', task: { id, title, due, notes: '', done: false } }, () => createTask({ id, title, due }));
    if (!result.ok) {
      if (result.code === 'unauthenticated') saveDraft(title);
      toast.error(result.message, { id, duration: 10_000 });
    } else if (view === 'hoy' && (due === null || due > today)) {
      toast.success(due ? `Guardada para ${formatDue(due, today)}` : 'Guardada sin fecha', { id });
    }
    return result.ok;
  };

  const toggle = async (task: Task) => {
    const next = { ...task, done: !task.done };
    if (next.done) toast.success('Hecha', { id: task.id, duration: 5000, action: { label: 'Deshacer', onClick: () => toggle(next) } });
    else toast.dismiss(task.id);
    const result = await commit({ type: 'put', task: next }, () => setTaskDone(task.id, next.done));
    if (!result.ok) showError(task.id, result, () => toggle(task));
  };

  const save = (task: Task, patch: TaskPatch) => {
    const current = shown.find((t) => t.id === task.id) ?? task;
    return commit({ type: 'put', task: { ...current, ...patch } }, () => updateTask(task.id, patch));
  };

  const offerRetry = (task: Task, patch: TaskPatch, failure: Failure) =>
    showError(task.id, failure, async () => {
      const result = await save(task, patch);
      if (!result.ok) offerRetry(task, patch, result);
    });

  const remove = async (task: Task) => {
    setOpen(null);
    const result = await commit({ type: 'remove', id: task.id }, () => deleteTask(task.id));
    if (!result.ok) showError(task.id, result, () => remove(task));
    else toast.success('Tarea eliminada', { id: task.id });
  };

  return (
    <>
      {view !== 'hechas' && (
        <QuickAdd today={today} defaultChoice={view === 'hoy' ? 'hoy' : 'nunca'} autoFocus={tasks.length === 0} onAdd={add} />
      )}
      {allDone && <p className="mt-8 text-lg font-semibold">Terminaste lo de hoy.</p>}
      {sections.length === 0 && <p className="mt-8 text-soft">{empty[view]}</p>}
      {sections.map((section) => (
        <section key={section.title} aria-label={section.title || 'Tareas hechas'} className="mt-8">
          {section.title && <h2 className="text-lg font-semibold">{section.title}</h2>}
          <ul className="mt-1">
            {section.tasks.map((task) => (
              <TaskRow key={task.id} task={task} today={today} showDue={section.title !== 'Hoy'} onToggle={() => toggle(task)} onOpen={() => setOpen(task)} />
            ))}
          </ul>
        </section>
      ))}
      {open && (
        <TaskPanel key={open.id} task={open} today={today} onSave={(patch) => save(open, patch)} onDelete={() => remove(open)}
          onClose={() => setOpen(null)} onLateFailure={(patch, failure) => offerRetry(open, patch, failure)} />
      )}
    </>
  );
}
