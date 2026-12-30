import { addDays, daysBetween, toLocal, type LocalDate } from '@/domain/dates';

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
};
export type NewTask = Pick<Task, 'id' | 'title' | 'due'>;
export type TaskPatch = Partial<Pick<Task, 'title' | 'notes' | 'due'>>;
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

export function formatDue(due: LocalDate, today: LocalDate): string {
  const days = daysBetween(today, due);
  if (days === 0) return 'hoy';
  if (days === 1) return 'mañana';
  if (days === -1) return 'ayer';
  if (days < 0 && days >= -7) return `hace ${-days} días`;
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('es-CO', { timeZone: 'UTC', ...options }).format(new Date(`${due}T00:00:00Z`));
  if (days > 0 && days < 7) return format({ weekday: 'long' });
  const year = Math.abs(days) > 180 ? ` ${due.slice(0, 4)}` : '';
  return `${Number(due.slice(8))} ${format({ month: 'short' })}${year}`;
}

export const formatLongDate = (date: LocalDate) =>
  new Intl.DateTimeFormat('es-CO', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date}T00:00:00Z`));

export const tomorrow = (today: LocalDate) => addDays(today, 1);
