import { addDays, daysBetween, isoWeekday, toLocal, weekStart, type LocalDate } from './dates';
import { weekProgress } from './progress';
import { practiceDays, type Practice, type Skill } from './skills';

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
/** Un recordatorio ya mostrado. `dismissed`: la persona eligió «Hoy no». */
export type SentReminder = { skillId: string; kind: Reminder['kind']; date: LocalDate; dismissed: boolean };
export type Reminder = { skillId: string; kind: 'meta' | 'retomar'; needed: number; remaining: number };

export const RULES = {
  graceDays: 2, maxPerWeek: 2, ignoredToBackOff: 3, backOffDays: 14, ignoredToStop: 5,
  hourDays: 28, minPracticesForHour: 5, defaultHour: 18, earliestHour: 8, latestHour: 20,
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

/** Hora local desde la que se avisa: una antes de lo habitual. `hours`: horas en que se registraron las prácticas recientes. */
export function reminderHour(hours: number[]): number {
  if (hours.length < RULES.minPracticesForHour) return RULES.defaultHour;
  const usual = [...hours].sort((a, b) => a - b)[Math.floor(hours.length / 2)];
  return Math.min(RULES.latestHour, Math.max(RULES.earliestHour, usual - 1));
}

type SkillData = { skills: Skill[]; practices: Practice[]; reminders: SentReminder[] };

export const toSkillState = (skill: Skill, { practices, reminders }: SkillData, timeZone: string): SkillState => ({
  id: skill.id, name: skill.name, target: skill.target, status: skill.status,
  createdOn: toLocal(new Date(skill.createdAt), timeZone).date,
  days: practiceDays(practices, skill.id),
  reminders: reminders.filter((r) => r.skillId === skill.id).map((r) => r.date),
});

export type VisibleReminder = Omit<Reminder, 'skillId'> & { skill: Skill; done: number; sent: boolean };

/**
 * El recordatorio que corresponde mostrar ahora, o null.
 * Si hoy ya se mostró uno, es ese o ninguno: nunca dos en un día. `hour` null: la app no está a la vista.
 */
export function reminderNow(data: SkillData, today: LocalDate, hour: number | null, timeZone: string): VisibleReminder | null {
  const show = (skillId: string, kind: Reminder['kind'], sent: boolean): VisibleReminder | null => {
    const skill = data.skills.find((s) => s.id === skillId);
    if (skill?.status !== 'active') return null;
    const days = practiceDays(data.practices, skillId);
    const { done, met } = weekProgress(days, skill.target, today);
    if (met || days.includes(today)) return null;
    return { skill, kind, done, needed: skill.target - done, remaining: 8 - isoWeekday(today), sent };
  };

  const shown = data.reminders.find((r) => r.date === today);
  if (shown) return shown.dismissed ? null : show(shown.skillId, shown.kind, true);

  const since = addDays(today, -RULES.hourDays);
  const hours = data.practices.flatMap((p) => (p.hour !== null && p.date >= since ? [p.hour] : []));
  if (hour === null || hour < reminderHour(hours)) return null;
  const next = pickReminder(data.skills.map((s) => toSkillState(s, data, timeZone)), today);
  return next && show(next.skillId, next.kind, false);
}

/** Anota como mostrado el que corresponde ahora. Si ya hay uno hoy, no cambia nada. */
export function sendReminder<D extends SkillData>(data: D, today: LocalDate, hour: number | null, timeZone: string): D {
  const next = reminderNow(data, today, hour, timeZone);
  if (!next || next.sent) return data;
  return { ...data, reminders: [...data.reminders, { skillId: next.skill.id, kind: next.kind, date: today, dismissed: false }] };
}

export const dismissReminder = <D extends SkillData>(data: D, today: LocalDate): D =>
  ({ ...data, reminders: data.reminders.map((r) => (r.date === today ? { ...r, dismissed: true } : r)) });
