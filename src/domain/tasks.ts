// Tareas: la entidad y sus reglas. Funciones puras: no saben de React, del navegador ni de dónde se guardan.
import { addDays, toLocal, type LocalDate } from './dates';

export type Task = {
  id: string;
  title: string;
  notes: string;
  due: LocalDate | null;
  createdAt: string;
  /** Momento en que se completó, o null si está pendiente. */
  completedAt: string | null;
  /** Veces que la fecha se movió hacia adelante. La usa la idea «Aplazada». */
  postponed: number;
  /** Habilidad que se practica al completarla. */
  skillId: string | null;
};
export type NewTask = Pick<Task, 'id' | 'title' | 'due' | 'skillId'>;
export type TaskPatch = Partial<Pick<Task, 'title' | 'notes' | 'due' | 'skillId'>>;
export type View = 'hoy' | 'pendientes' | 'hechas';
export type Section = { title: string; tasks: Task[] };

const DONE_DAYS = 14;

export const addTask = (tasks: Task[], task: NewTask, now: Date): Task[] =>
  [...tasks, { ...task, notes: '', createdAt: now.toISOString(), completedAt: null, postponed: 0 }];

export const editTask = (tasks: Task[], id: string, patch: TaskPatch): Task[] =>
  tasks.map((t) => {
    if (t.id !== id) return t;
    const postponed = Boolean(t.due && patch.due && patch.due > t.due);
    return { ...t, ...patch, postponed: t.postponed + (postponed ? 1 : 0) };
  });

/** Completar dos veces conserva el primer momento. */
export const setDone = (tasks: Task[], id: string, done: boolean, now: Date): Task[] =>
  tasks.map((t) => (t.id === id ? { ...t, completedAt: done ? (t.completedAt ?? now.toISOString()) : null } : t));

export const removeTask = (tasks: Task[], id: string): Task[] => tasks.filter((t) => t.id !== id);

const byDue = (a: Task, b: Task) => (a.due ?? '9999').localeCompare(b.due ?? '9999');

/** Reparte las tareas en las secciones de cada vista. Las vacías no se devuelven. */
export function toSections(tasks: Task[], view: View, today: LocalDate, timeZone: string): Section[] {
  const doneOn = (t: Task) => (t.completedAt ? toLocal(new Date(t.completedAt), timeZone).date : null);
  const pending = tasks.filter((t) => !t.completedAt).toSorted(byDue);
  const done = tasks.filter((t) => t.completedAt).toSorted((a, b) => b.completedAt!.localeCompare(a.completedAt!));
  const overdue = { title: 'Vencidas', tasks: pending.filter((t) => t.due !== null && t.due < today) };
  const dueToday = pending.filter((t) => t.due === today);

  const sections: Record<View, Section[]> = {
    hoy: [overdue, { title: 'Hoy', tasks: [...dueToday, ...done.filter((t) => doneOn(t) === today)] }],
    pendientes: [
      overdue,
      { title: 'Hoy', tasks: dueToday },
      { title: 'Próximas', tasks: pending.filter((t) => t.due !== null && t.due > today) },
      { title: 'Sin fecha', tasks: pending.filter((t) => t.due === null) },
    ],
    hechas: [{ title: '', tasks: done.filter((t) => doneOn(t)! > addDays(today, -DONE_DAYS)) }],
  };
  return sections[view].filter((s) => s.tasks.length);
}

/** Fecha local en que se completó cada tarea hecha. */
export const completedDates = (tasks: Task[], timeZone: string): LocalDate[] =>
  tasks.flatMap((t) => (t.completedAt ? [toLocal(new Date(t.completedAt), timeZone).date] : []));

export const tomorrow = (today: LocalDate) => addDays(today, 1);

/** Avance del día: de lo que la vista «Hoy» muestra (vencidas, de hoy y hechas hoy), cuánto está hecho. */
export function dayProgress(tasks: Task[], today: LocalDate, timeZone: string) {
  const shown = toSections(tasks, 'hoy', today, timeZone).flatMap((s) => s.tasks);
  return { done: shown.filter((t) => t.completedAt).length, total: shown.length };
}
