import { addDays, weekStart, type LocalDate } from './dates';

/** Días distintos practicados en la semana que empieza en `monday`. */
export function daysInWeek(days: LocalDate[], monday: LocalDate): number {
  const end = addDays(monday, 7);
  return new Set(days.filter((d) => d >= monday && d < end)).size;
}

export function weekProgress(days: LocalDate[], target: number, today: LocalDate) {
  const done = daysInWeek(days, weekStart(today));
  return { done, target, ratio: Math.min(done / target, 1), met: done >= target };
}

/** Semanas completas ya terminadas, de la más antigua a la más reciente. No cuenta la semana en que se creó. */
export function pastWeeks(days: LocalDate[], createdOn: LocalDate, today: LocalDate, max = 8): number[] {
  const weeks: number[] = [];
  for (let i = max; i >= 1; i--) {
    const monday = addDays(weekStart(today), -7 * i);
    if (monday >= createdOn) weeks.push(daysInWeek(days, monday));
  }
  return weeks;
}

export function consistency(days: LocalDate[], target: number, createdOn: LocalDate, today: LocalDate) {
  const weeks = pastWeeks(days, createdOn, today);
  return { met: weeks.filter((n) => n >= target).length, total: weeks.length };
}
