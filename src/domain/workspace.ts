// Lo que une tareas y habilidades. Cada función devuelve todo junto para que se guarde de una sola vez.
import { toLocal } from './dates';
import type { IdeaResponse } from './ideas';
import type { SentReminder } from './reminders';
import type { Practice, Skill } from './skills';
import { editTask, setDone, type Task, type TaskPatch } from './tasks';

export type Workspace = { tasks: Task[]; skills: Skill[]; practices: Practice[]; reminders: SentReminder[]; ideaResponses: IdeaResponse[] };

/** La práctica de una tarea sigue a la tarea: existe solo si está completada y tiene habilidad. */
function syncPractice<W extends Workspace>(data: W, taskId: string, timeZone: string): W {
  const others = data.practices.filter((p) => p.taskId !== taskId);
  const task = data.tasks.find((t) => t.id === taskId);
  if (!task?.completedAt || !task.skillId) return { ...data, practices: others };
  const { date, hour } = toLocal(new Date(task.completedAt), timeZone);
  return { ...data, practices: [...others, { skillId: task.skillId, taskId, date, hour }] };
}

/** Completar registra la práctica; reabrir la quita. */
export const completeTask = <W extends Workspace>(data: W, id: string, done: boolean, now: Date, timeZone: string): W =>
  syncPractice({ ...data, tasks: setDone(data.tasks, id, done, now) }, id, timeZone);

export function updateTask<W extends Workspace>(data: W, id: string, patch: TaskPatch, timeZone: string): W {
  const next = { ...data, tasks: editTask(data.tasks, id, patch) };
  return 'skillId' in patch ? syncPractice(next, id, timeZone) : next;
}

/** Borra la habilidad y su historial. Sus tareas se conservan, sin habilidad. */
export const removeSkill = <W extends Workspace>(data: W, id: string): W => ({
  ...data,
  skills: data.skills.filter((s) => s.id !== id),
  practices: data.practices.filter((p) => p.skillId !== id),
  reminders: data.reminders.filter((r) => r.skillId !== id),
  tasks: data.tasks.map((t) => (t.skillId === id ? { ...t, skillId: null } : t)),
});
