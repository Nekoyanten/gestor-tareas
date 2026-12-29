import { addDays, daysBetween, isoWeekday, weekStart, type LocalDate } from './dates';
import { weekProgress } from './progress';

export type SkillState = {
  id: string;
  name: string;
  target: number;
  status: 'active' | 'paused' | 'achieved';
  createdOn: LocalDate;
  days: LocalDate[];
  /** Días en que ya se envió un recordatorio de esta habilidad. */
  reminders: LocalDate[];
};
export type Reminder = { skillId: string; kind: 'meta' | 'retomar'; needed: number; remaining: number };

export const RULES = {
  graceDays: 2, maxPerWeek: 2, ignoredToBackOff: 3, backOffDays: 14, ignoredToStop: 5,
  minPracticesForHour: 5, defaultHour: 18, earliestHour: 8, latestHour: 20,
};

export function reminderFor(s: SkillState, today: LocalDate): Reminder | null {
  if (s.status !== 'active' || s.days.includes(today)) return null;
  if (daysBetween(s.createdOn, today) < RULES.graceDays) return null;

  const { done } = weekProgress(s.days, s.target, today);
  const needed = s.target - done;
  if (needed <= 0) return null;
  const remaining = 8 - isoWeekday(today); // incluye hoy

  // Recordatorios sin ninguna práctica posterior: si se acumulan, se insiste menos.
  const lastDay = s.days.reduce((a, b) => (a > b ? a : b), '');
  const ignored = s.reminders.filter((r) => r > lastDay).length;
  if (ignored >= RULES.ignoredToStop) return null;
  if (ignored >= RULES.ignoredToBackOff) {
    const last = s.reminders.reduce((a, b) => (a > b ? a : b));
    return daysBetween(last, today) >= RULES.backOffDays ? { skillId: s.id, kind: 'retomar', needed, remaining } : null;
  }

  const monday = weekStart(today);
  const thisWeek = s.reminders.filter((r) => r >= monday && r < addDays(monday, 7)).length;
  if (needed < remaining || thisWeek >= RULES.maxPerWeek) return null; // todavía hay margen, o ya se insistió
  return { skillId: s.id, kind: 'meta', needed, remaining };
}

/** Uno por persona y día: el más urgente; si empatan, la habilidad que lleva más tiempo sin practicarse. */
export function pickReminder(skills: SkillState[], today: LocalDate): Reminder | null {
  const last = (id: string) => skills.find((s) => s.id === id)!.days.reduce((a, b) => (a > b ? a : b), '');
  return skills.map((s) => reminderFor(s, today)).filter((r) => r !== null)
    .sort((a, b) => b.needed / b.remaining - a.needed / a.remaining || last(a.skillId).localeCompare(last(b.skillId)))[0] ?? null;
}

/** Hora local de envío: la elegida, o una hora antes de lo habitual. `hours`: registros de los últimos 28 días. */
export function reminderHour(chosen: number | null, hours: number[]): number {
  if (chosen !== null) return chosen;
  if (hours.length < RULES.minPracticesForHour) return RULES.defaultHour;
  const usual = [...hours].sort((a, b) => a - b)[Math.floor(hours.length / 2)];
  return Math.min(RULES.latestHour, Math.max(RULES.earliestHour, usual - 1));
}
