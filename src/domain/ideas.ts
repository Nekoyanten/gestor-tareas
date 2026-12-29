import { daysBetween, type LocalDate } from './dates';
import { pastWeeks } from './progress';
import type { SkillState } from './reminders';

export type Band = 'mañana' | 'tarde' | 'noche';
export type Idea =
  | { kind: 'sobrecarga'; subject: ''; load: number; typical: number }
  | { kind: 'aplazada'; subject: string; title: string; times: number }
  | { kind: 'meta'; subject: string; name: string; current: number; suggested: number }
  | { kind: 'momento'; subject: ''; band: Band; share: number };

export type IdeasInput = {
  today: LocalDate;
  /** Tareas que la persona completó en los 28 días anteriores a hoy, en su hora local. */
  completions: { date: LocalDate; hour: number }[];
  completedToday: number;
  openTasks: { id: string; title: string; dueDate: LocalDate | null; postponed: number }[];
  skills: SkillState[];
  responses: { kind: Idea['kind']; subject: string; response: 'useful' | 'dismissed'; on: LocalDate }[];
};

const bandOf = (hour: number): Band => (hour >= 5 && hour < 12 ? 'mañana' : hour >= 12 && hour < 18 ? 'tarde' : 'noche');

function overload({ today, completions, completedToday, openTasks }: IdeasInput): Idea[] {
  const perDay = new Map<LocalDate, number>();
  completions.forEach((c) => perDay.set(c.date, (perDay.get(c.date) ?? 0) + 1));
  if (perDay.size < 10) return [];
  const typical = [...perDay.values()].sort((a, b) => a - b)[Math.floor(perDay.size / 2)];
  const load = completedToday + openTasks.filter((t) => t.dueDate !== null && t.dueDate <= today).length;
  return load >= 5 && load >= typical * 2 && completedToday < typical ? [{ kind: 'sobrecarga', subject: '', load, typical }] : [];
}

const postponed = ({ openTasks }: IdeasInput): Idea[] =>
  openTasks.filter((t) => t.postponed >= 3).sort((a, b) => b.postponed - a.postponed)
    .map((t) => ({ kind: 'aplazada', subject: t.id, title: t.title, times: t.postponed }));

const goal = ({ skills, today }: IdeasInput): Idea[] => skills.filter((s) => s.status === 'active').flatMap((s) => {
  const weeks = pastWeeks(s.days, s.createdOn, today, 4);
  if (weeks.length < 4 || weeks.some((n) => n >= s.target)) return [];
  const average = weeks.reduce((a, b) => a + b, 0) / 4;
  const suggested = Math.max(1, Math.round(average));
  return average > 0 && suggested < s.target ? [{ kind: 'meta' as const, subject: s.id, name: s.name, current: s.target, suggested }] : [];
});

function bestTime({ completions }: IdeasInput): Idea[] {
  if (completions.length < 20 || new Set(completions.map((c) => c.date)).size < 8) return [];
  const count: Record<Band, number> = { mañana: 0, tarde: 0, noche: 0 };
  completions.forEach((c) => count[bandOf(c.hour)]++);
  const [band, n] = (Object.entries(count) as [Band, number][]).sort((a, b) => b[1] - a[1])[0];
  const share = n / completions.length;
  return share >= 0.5 ? [{ kind: 'momento', subject: '', band, share }] : [];
}

/** Ideas vigentes en orden de utilidad inmediata. «Hoy» muestra la primera; «Progreso», hasta tres. */
export function ideas(input: IdeasInput): Idea[] {
  const resting = (i: Idea) => input.responses.some((r) => r.kind === i.kind && r.subject === i.subject
    && daysBetween(r.on, input.today) < (r.response === 'dismissed' ? 30 : 7));
  return [overload, postponed, goal, bestTime].flatMap((rule) => rule(input)).filter((i) => !resting(i));
}
