import { addDays, daysBetween, toLocal, type LocalDate } from './dates';
import { pastWeeks } from './progress';
import { reminderNow, toSkillState, type SkillState } from './reminders';
import type { Task } from './tasks';
import type { Workspace } from './workspace';

const OBSERVED_DAYS = 28;
/** Días que una idea descansa después de responderla. */
const REST_DAYS = { dismissed: 30, useful: 7 };

export type Band = 'mañana' | 'tarde' | 'noche';
export type Idea =
  | { kind: 'sobrecarga'; subject: ''; load: number; typical: number }
  | { kind: 'aplazada'; subject: string; title: string; times: number }
  | { kind: 'meta'; subject: string; name: string; current: number; suggested: number }
  | { kind: 'momento'; subject: ''; band: Band; share: number };

/** `subject`: la tarea o habilidad de la que habla, o vacío. */
export type IdeaResponse = { kind: Idea['kind']; subject: string; response: 'useful' | 'dismissed'; on: LocalDate };

export type IdeasInput = {
  today: LocalDate;
  /** Tareas que la persona completó en los 28 días anteriores a hoy, en su hora local. */
  completions: { date: LocalDate; hour: number }[];
  completedToday: number;
  openTasks: Pick<Task, 'id' | 'title' | 'due' | 'postponed'>[];
  skills: SkillState[];
  responses: IdeaResponse[];
};

const bandOf = (hour: number): Band => (hour >= 5 && hour < 12 ? 'mañana' : hour >= 12 && hour < 18 ? 'tarde' : 'noche');

function overload({ today, completions, completedToday, openTasks }: IdeasInput): Idea[] {
  const perDay = new Map<LocalDate, number>();
  completions.forEach((c) => perDay.set(c.date, (perDay.get(c.date) ?? 0) + 1));
  if (perDay.size < 10) return [];
  const typical = [...perDay.values()].sort((a, b) => a - b)[Math.floor(perDay.size / 2)];
  const load = completedToday + openTasks.filter((t) => t.due !== null && t.due <= today).length;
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
    && daysBetween(r.on, input.today) < REST_DAYS[r.response]);
  return [overload, postponed, goal, bestTime].flatMap((rule) => rule(input)).filter((i) => !resting(i));
}

type IdeasData = Pick<Workspace, 'tasks' | 'skills' | 'practices' | 'reminders' | 'ideaResponses'>;

/** Las ideas que corresponden a lo guardado. */
export function currentIdeas(data: IdeasData, today: LocalDate, timeZone: string): Idea[] {
  const completions = data.tasks.flatMap((t) => (t.completedAt ? [toLocal(new Date(t.completedAt), timeZone)] : []));
  const since = addDays(today, -OBSERVED_DAYS);
  return ideas({
    today,
    completions: completions.filter((c) => c.date >= since && c.date < today),
    completedToday: completions.filter((c) => c.date === today).length,
    openTasks: data.tasks.filter((t) => !t.completedAt),
    skills: data.skills.map((s) => toSkillState(s, data, timeZone)),
    responses: data.ideaResponses,
  });
}

/** La primera idea, salvo que hoy ya haya o haya habido un recordatorio. */
export function ideaForToday(data: IdeasData, today: LocalDate, hour: number | null, timeZone: string): Idea | null {
  if (data.reminders.some((r) => r.date === today) || reminderNow(data, today, hour, timeZone)) return null;
  return currentIdeas(data, today, timeZone)[0] ?? null;
}

/** Guarda la respuesta y olvida las que ya no ocultan nada. */
export const respondToIdea = <D extends { ideaResponses: IdeaResponse[] }>(data: D, { kind, subject }: Idea, response: IdeaResponse['response'], on: LocalDate): D => ({
  ...data,
  ideaResponses: [...data.ideaResponses.filter((r) => daysBetween(r.on, on) < REST_DAYS.dismissed && !(r.kind === kind && r.subject === subject)), { kind, subject, response, on }],
});
