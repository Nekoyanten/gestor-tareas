import { z } from 'zod';
import type { SentReminder } from '@/domain/reminders';
import type { Practice, Skill } from '@/domain/skills';
import type { Task } from '@/domain/tasks';
import type { Workspace } from '@/domain/workspace';

export const STORAGE_KEY = 'gestor-tareas';

const taskSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200),
  notes: z.string().max(5000),
  due: z.iso.date().nullable(),
  createdAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
  postponed: z.int().min(0),
  skillId: z.uuid().nullable(),
}) satisfies z.ZodType<Task>;

const skillSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(60),
  target: z.int().min(1).max(7),
  status: z.enum(['active', 'paused', 'achieved']),
  createdAt: z.iso.datetime(),
}) satisfies z.ZodType<Skill>;

const practiceSchema = z.object({
  skillId: z.uuid(),
  taskId: z.uuid().nullable(),
  date: z.iso.date(),
  hour: z.int().min(0).max(23).nullable(),
}) satisfies z.ZodType<Practice>;

const reminderSchema = z.object({
  skillId: z.uuid(),
  kind: z.enum(['meta', 'retomar']),
  date: z.iso.date(),
  dismissed: z.boolean(),
}) satisfies z.ZodType<SentReminder>;

/** `version` permite convertir los datos guardados cuando el formato cambie. */
const dataSchema = z.object({
  version: z.literal(3),
  tasks: z.array(taskSchema),
  skills: z.array(skillSchema),
  practices: z.array(practiceSchema),
  reminders: z.array(reminderSchema),
});
/** Versión 2: antes de los recordatorios. */
const fromV2 = z.object({
  version: z.literal(2), tasks: z.array(taskSchema), skills: z.array(skillSchema), practices: z.array(practiceSchema.omit({ hour: true })),
}).transform(({ tasks, skills, practices }): Data =>
  ({ ...empty, tasks, skills, practices: practices.map((practice) => ({ ...practice, hour: null })) }));
/** Versión 1: solo tareas, antes de las habilidades. */
const fromV1 = z.object({ version: z.literal(1), tasks: z.array(taskSchema.omit({ skillId: true })) })
  .transform(({ tasks }): Data => ({ ...empty, tasks: tasks.map((task) => ({ ...task, skillId: null })) }));
const anyVersion = z.union([dataSchema, fromV2, fromV1]);
export type Data = z.infer<typeof dataSchema>;
export type State = { status: 'ready'; data: Data } | { status: 'damaged' };

export const empty: Data = { version: 3, tasks: [], skills: [], practices: [], reminders: [] };

/** Texto a datos, o null si no tiene el formato esperado. */
export function parseData(text: string): Data | null {
  try {
    return anyVersion.parse(JSON.parse(text));
  } catch {
    return null;
  }
}

function toState(text: string | null): State {
  const data = text === null ? empty : parseData(text);
  return data ? { status: 'ready', data } : { status: 'damaged' };
}

let cache: { text: string | null; state: State } | undefined;
const listeners = new Set<() => void>();

/** Lee siempre lo último guardado, también si lo cambió otra pestaña. */
export function getState(): State {
  const text = localStorage.getItem(STORAGE_KEY);
  if (!cache || cache.text !== text) cache = { text, state: toState(text) };
  return cache.state;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Reemplaza todos los datos. Devuelve falso si el navegador no pudo guardar; en ese caso nada cambia. */
export function replaceData(data: Data): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('No se pudo guardar', error);
    return false;
  }
  listeners.forEach((notify) => notify());
  // Pide al navegador que no borre los datos si le falta espacio.
  void navigator.storage?.persist?.();
  return true;
}

export function updateData(change: (data: Workspace) => Workspace): boolean {
  const state = getState();
  // Nunca se escribe encima de datos que no se pudieron leer.
  return state.status === 'ready' && replaceData({ ...state.data, ...change(state.data) });
}

export const clearData = () => replaceData(empty);
