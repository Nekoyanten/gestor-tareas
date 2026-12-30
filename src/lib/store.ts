import { z } from 'zod';
import type { Task } from '@/features/tasks/model';

export const STORAGE_KEY = 'gestor-tareas';

const taskSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200),
  notes: z.string().max(5000),
  due: z.iso.date().nullable(),
  createdAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
  postponed: z.int().min(0),
}) satisfies z.ZodType<Task>;

/** `version` permite convertir los datos guardados cuando el formato cambie. */
const dataSchema = z.object({ version: z.literal(1), tasks: z.array(taskSchema) });
export type Data = z.infer<typeof dataSchema>;
export type State = { status: 'ready'; data: Data } | { status: 'damaged' };

const empty: Data = { version: 1, tasks: [] };

/** Texto a datos, o null si no tiene el formato esperado. */
export function parseData(text: string): Data | null {
  try {
    return dataSchema.parse(JSON.parse(text));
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

export function updateTasks(change: (tasks: Task[]) => Task[]): boolean {
  const state = getState();
  // Nunca se escribe encima de datos que no se pudieron leer.
  return state.status === 'ready' && replaceData({ ...state.data, tasks: change(state.data.tasks) });
}

export const clearData = () => replaceData(empty);
