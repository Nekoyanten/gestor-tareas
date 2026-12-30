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

const days = (n: number) => (n === 1 ? '1 día' : `${n} días`);

/** «2 de 3 días esta semana», o que ya se cumplió la meta. */
export const formatWeek = ({ done, target, met }: { done: number; target: number; met: boolean }) =>
  met ? `meta cumplida, ${days(done)} esta semana` : `${done} de ${days(target)} esta semana`;
