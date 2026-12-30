import { z } from 'zod';
import type { IdeaResponse } from '@/domain/ideas';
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

const responseSchema = z.object({
  kind: z.enum(['sobrecarga', 'aplazada', 'meta', 'momento']),
  subject: z.string(),
  response: z.enum(['useful', 'dismissed']),
  on: z.iso.date(),
}) satisfies z.ZodType<IdeaResponse>;

const VERSION = 4;
const dataSchema = z.object({
  version: z.literal(VERSION),
  tasks: z.array(taskSchema),
  skills: z.array(skillSchema),
  practices: z.array(practiceSchema),
  reminders: z.array(reminderSchema),
  ideaResponses: z.array(responseSchema),
});
export type Data = z.infer<typeof dataSchema>;
export type State = { status: 'ready'; data: Data } | { status: 'damaged' };

export const empty: Data = { version: VERSION, tasks: [], skills: [], practices: [], reminders: [], ideaResponses: [] };

// Un paso por versión: cada uno agrega lo que trajo la siguiente. El resultado se valida al final.
type Raw = Record<string, unknown>;
const withField = (list: unknown, field: string) => (list as Raw[]).map((item) => ({ ...item, [field]: null }));
const upgrades: Record<number, (data: Raw) => Raw> = {
  1: (data) => ({ ...data, tasks: withField(data.tasks, 'skillId'), skills: [], practices: [] }), // habilidades
  2: (data) => ({ ...data, practices: withField(data.practices, 'hour'), reminders: [] }), // recordatorios
  3: (data) => ({ ...data, ideaResponses: [] }), // ideas
};

/** Texto a datos de la versión actual, o null si no tiene el formato esperado. */
export function parseData(text: string): Data | null {
  try {
    let data = JSON.parse(text) as Raw;
    for (let version = Number(data.version); version in upgrades; version++) data = { ...upgrades[version](data), version: version + 1 };
    return dataSchema.parse(data);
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
