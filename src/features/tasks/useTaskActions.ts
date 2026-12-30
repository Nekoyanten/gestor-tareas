'use client';

import { toast } from 'sonner';
import type { LocalDate } from '@/domain/dates';
import { addTask, editTask, removeTask, setDone, type NewTask, type Task, type TaskPatch } from '@/domain/tasks';
import { updateTasks } from '@/infra/store';
import { formatDue } from './format';

/** Aplica el cambio o avisa que el navegador no pudo guardarlo. */
function save(change: (tasks: Task[]) => Task[]): boolean {
  const ok = updateTasks(change);
  if (!ok) toast.error('No pudimos guardar en este navegador. Puede que no quede espacio.', { id: 'guardar', duration: 10_000 });
  return ok;
}

/**
 * Casos de uso de las tareas: une las reglas del dominio con el guardado y los avisos.
 * Los componentes solo llaman a estas funciones; no saben dónde se guarda nada.
 * Cada una devuelve falso si no se pudo guardar.
 */
export function useTaskActions(today: LocalDate, { announceLater }: { announceLater: boolean }) {
  const add = (task: NewTask) => {
    const ok = save((all) => addTask(all, task, new Date()));
    if (ok && announceLater && (task.due === null || task.due > today)) {
      toast.success(task.due ? `Guardada para ${formatDue(task.due, today)}` : 'Guardada sin fecha');
    }
    return ok;
  };

  const toggle = (id: string, done: boolean): boolean => {
    if (!save((all) => setDone(all, id, done, new Date()))) return false;
    if (done) toast.success('Hecha', { id, duration: 5000, action: { label: 'Deshacer', onClick: () => toggle(id, false) } });
    else toast.dismiss(id);
    return true;
  };

  const edit = (id: string, patch: TaskPatch) => save((all) => editTask(all, id, patch));

  const remove = (id: string) => {
    const ok = save((all) => removeTask(all, id));
    if (ok) toast.success('Tarea eliminada', { id });
    return ok;
  };

  return { add, toggle, edit, remove };
}
