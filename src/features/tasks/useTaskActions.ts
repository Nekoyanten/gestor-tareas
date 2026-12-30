'use client';

import { toast } from 'sonner';
import type { LocalDate } from '@/domain/dates';
import { weekProgress } from '@/domain/progress';
import { practiceDays } from '@/domain/skills';
import { addTask, removeTask, type NewTask, type TaskPatch } from '@/domain/tasks';
import { completeTask, updateTask, type Workspace } from '@/domain/workspace';
import { formatDue, formatWeek } from '@/features/shared/format';
import { save } from '@/features/shared/save';
import { browserZone } from '@/infra/hooks';

/** «Hecha», y si la tarea tiene habilidad, cómo va la semana con ella. */
function doneText({ tasks, skills, practices }: Workspace, taskId: string, today: LocalDate): string {
  const skill = skills.find((s) => s.id === tasks.find((t) => t.id === taskId)?.skillId);
  return skill ? `Hecha. ${skill.name}: ${formatWeek(weekProgress(practiceDays(practices, skill.id), skill.target, today))}` : 'Hecha';
}

/**
 * Casos de uso de las tareas: une las reglas del dominio con el guardado y los avisos.
 * Los componentes solo llaman a estas funciones; no saben dónde se guarda nada.
 * Cada una devuelve falso si no se pudo guardar.
 */
export function useTaskActions(today: LocalDate, { announceLater }: { announceLater: boolean }) {
  const add = (task: NewTask) => {
    const ok = save((data) => ({ ...data, tasks: addTask(data.tasks, task, new Date()) }));
    if (ok && announceLater && (task.due === null || task.due > today)) {
      toast.success(task.due ? `Guardada para ${formatDue(task.due, today)}` : 'Guardada sin fecha');
    }
    return ok;
  };

  const toggle = (id: string, done: boolean): boolean => {
    let text = '';
    const ok = save((data) => {
      const next = completeTask(data, id, done, new Date(), browserZone());
      text = doneText(next, id, today);
      return next;
    });
    if (!ok) return false;
    if (done) toast.success(text, { id, duration: 5000, action: { label: 'Deshacer', onClick: () => toggle(id, false) } });
    else toast.dismiss(id);
    return true;
  };

  const edit = (id: string, patch: TaskPatch) => save((data) => updateTask(data, id, patch, browserZone()));

  const remove = (id: string) => {
    const ok = save((data) => ({ ...data, tasks: removeTask(data.tasks, id) }));
    if (ok) toast.success('Tarea eliminada', { id });
    return ok;
  };

  return { add, toggle, edit, remove };
}
