import { addDays, daysBetween, type LocalDate } from '@/domain/dates';

export type Task = { id: string; title: string; notes: string; due: LocalDate | null; done: boolean };
export type TaskPatch = Partial<Pick<Task, 'title' | 'notes' | 'due'>>;
export type View = 'hoy' | 'pendientes' | 'hechas';
export type Section = { title: string; tasks: Task[] };

/** Cambio que se muestra antes de que el servidor responda. */
export type Change = { type: 'put'; task: Task } | { type: 'remove'; id: string };

export function applyChange(tasks: Task[], change: Change): Task[] {
  if (change.type === 'remove') return tasks.filter((t) => t.id !== change.id);
  const exists = tasks.some((t) => t.id === change.task.id);
  return exists ? tasks.map((t) => (t.id === change.task.id ? change.task : t)) : [...tasks, change.task];
}

const byDue = (a: Task, b: Task) => (a.due ?? '9999').localeCompare(b.due ?? '9999');

/** Reparte las tareas en las secciones de cada vista. Las vacías no se devuelven. */
export function toSections(tasks: Task[], view: View, today: LocalDate): Section[] {
  if (view === 'hechas') return [{ title: '', tasks: tasks.filter((t) => t.done) }].filter((s) => s.tasks.length);

  const sorted = tasks.toSorted(byDue);
  const overdue = (t: Task) => t.due !== null && t.due < today;
  const sections: Section[] = [
    { title: 'Vencidas', tasks: sorted.filter((t) => overdue(t) && !(view === 'hoy' && t.done)) },
    view === 'hoy'
      ? { title: 'Hoy', tasks: [...sorted.filter((t) => !t.done && t.due === today), ...sorted.filter((t) => t.done)] }
      : { title: 'Hoy', tasks: sorted.filter((t) => t.due === today) },
  ];
  if (view === 'pendientes') {
    sections.push({ title: 'Próximas', tasks: sorted.filter((t) => t.due !== null && t.due > today) });
    sections.push({ title: 'Sin fecha', tasks: sorted.filter((t) => t.due === null) });
  }
  return sections.filter((s) => s.tasks.length);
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
