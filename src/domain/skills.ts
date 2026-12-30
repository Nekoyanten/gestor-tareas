// Habilidades: qué se practica, con qué meta semanal y qué días se practicó.
import { addDays, weekStart, type LocalDate } from './dates';

export type SkillStatus = 'active' | 'paused' | 'achieved';
export type Skill = {
  id: string;
  name: string;
  /** Días por semana que se quiere practicar, de 1 a 7. */
  target: number;
  status: SkillStatus;
  createdAt: string;
};
/** `taskId` es la tarea que la registró al completarse, o null si se anotó a mano. */
export type Practice = { skillId: string; taskId: string | null; date: LocalDate };
export type NewSkill = Pick<Skill, 'id' | 'name' | 'target'>;
export type SkillPatch = Partial<Pick<Skill, 'name' | 'target' | 'status'>>;

export const addSkill = (skills: Skill[], skill: NewSkill, now: Date): Skill[] =>
  [...skills, { ...skill, status: 'active', createdAt: now.toISOString() }];

export const editSkill = (skills: Skill[], id: string, patch: SkillPatch): Skill[] =>
  skills.map((s) => (s.id === id ? { ...s, ...patch } : s));

const isManual = (p: Practice, skillId: string, date: LocalDate) => p.skillId === skillId && p.taskId === null && p.date === date;

/** Anota o quita la práctica hecha a mano de un día. Lo que registró una tarea no se toca. */
export function setPracticed(practices: Practice[], skillId: string, date: LocalDate, practiced: boolean): Practice[] {
  const others = practices.filter((p) => !isManual(p, skillId, date));
  return practiced ? [...others, { skillId, taskId: null, date }] : others;
}

export const hasManualPractice = (practices: Practice[], skillId: string, date: LocalDate) =>
  practices.some((p) => isManual(p, skillId, date));

export const practiceDays = (practices: Practice[], skillId: string): LocalDate[] =>
  practices.filter((p) => p.skillId === skillId).map((p) => p.date);

/** De lunes a domingo, si se practicó cada día de la semana de `today`. */
export function weekMarks(days: LocalDate[], today: LocalDate): boolean[] {
  const monday = weekStart(today);
  return Array.from({ length: 7 }, (_, i) => days.includes(addDays(monday, i)));
}
