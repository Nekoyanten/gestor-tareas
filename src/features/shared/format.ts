// Cómo se muestran las fechas en pantalla. Es presentación, por eso no vive en el dominio.
import { daysBetween, type LocalDate } from '@/domain/dates';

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

export const formatDays = (n: number) => (n === 1 ? '1 día' : `${n} días`);

/** «2 de 3 días esta semana», o que ya se cumplió la meta. */
export const formatWeek = ({ done, target, met }: { done: number; target: number; met: boolean }) =>
  met ? `meta cumplida, ${formatDays(done)} esta semana` : `${done} de ${formatDays(target)} esta semana`;

export const formatConsistency = ({ met, total }: { met: number; total: number }) =>
  `Cumpliste ${met} de ${total} ${total === 1 ? 'semana' : 'semanas'}.`;

export const formatTasks = (n: number) => (n === 1 ? '1 tarea hecha' : `${n} tareas hechas`);

/** Comparación con el mismo tramo de la semana anterior. Sin nada con qué comparar, no dice nada. */
export function formatChange(total: number, before: number): string | null {
  if (before === 0) return null;
  const change = total - before;
  if (change === 0) return 'Igual que la semana pasada a esta altura';
  return `${Math.abs(change)} ${change > 0 ? 'más' : 'menos'} que la semana pasada a esta altura`;
}

/** El motivo del aviso, sin culpa. Si la meta ya no se alcanza, no lo oculta ni la pide. */
export function formatReminder({ kind, done, needed, remaining }: { kind: 'meta' | 'retomar'; done: number; needed: number; remaining: number }): string {
  if (kind === 'retomar') return 'hace un tiempo que no la practicas. Puedes retomarla hoy, bajar la meta o pausarla.';
  if (needed > remaining) return `llevas ${done} de ${formatDays(done + needed)} esta semana. Practicar hoy también suma.`;
  return `te ${needed === 1 ? 'falta' : 'faltan'} ${formatDays(needed)} para tu meta y la semana termina ${remaining === 1 ? 'hoy' : 'el domingo'}.`;
}
