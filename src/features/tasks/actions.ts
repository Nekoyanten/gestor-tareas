'use server';

import { revalidatePath } from 'next/cache';
import type { z } from 'zod';
import { fail, type Result } from '@/lib/result';
import { getSession } from '@/lib/session';
import type { TaskPatch } from './model';
import { idSchema, newTaskSchema, taskPatchSchema, type NewTask } from './schema';

type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;
type DbError = { code?: string; message: string } | null;

/** Mismo recorrido para todas: validar, comprobar la sesión, ejecutar y refrescar. */
async function run<T>(schema: z.ZodType<T>, input: unknown, execute: (session: Session, data: T) => Promise<Result>): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail('invalid');
  try {
    const session = await getSession();
    if (!session) return fail('unauthenticated');
    const result = await execute(session, parsed.data);
    if (result.ok) revalidatePath('/', 'layout');
    return result;
  } catch (error) {
    console.error('tasks', error);
    return fail('unavailable');
  }
}

/** `found` es falso cuando ninguna fila coincidió: no existe o no hay permiso. */
function toResult(error: DbError, found = true): Result {
  if (error?.message === 'not_found' || (!error && !found)) return fail('not_found');
  if (!error) return { ok: true, data: undefined };
  console.error('tasks', error.code, error.message);
  return fail('unavailable');
}

export async function createTask(input: NewTask): Promise<Result> {
  return run(newTaskSchema, input, async ({ supabase, userId }, { id, title, due }) => {
    // Repetir el envío con el mismo id no crea otra tarea.
    const { error } = await supabase.from('tasks').upsert(
      { id, title, due_date: due, created_by: userId, assignee_id: userId },
      { ignoreDuplicates: true },
    );
    return toResult(error);
  });
}

export async function updateTask(id: string, patch: TaskPatch): Promise<Result> {
  return run(idSchema, id, async ({ supabase }, taskId) => {
    const parsed = taskPatchSchema.safeParse(patch);
    if (!parsed.success) return fail('invalid');
    const { due, ...rest } = parsed.data;
    const { data, error } = await supabase.from('tasks')
      .update(due === undefined ? rest : { ...rest, due_date: due }).eq('id', taskId).select('id');
    return toResult(error, Boolean(data?.length));
  });
}

export async function setTaskDone(id: string, done: boolean): Promise<Result> {
  return run(idSchema, id, async ({ supabase }, taskId) => {
    const { error } = await supabase.rpc(done ? 'complete_task' : 'reopen_task', { p_task: taskId });
    return toResult(error);
  });
}

export async function deleteTask(id: string): Promise<Result> {
  return run(idSchema, id, async ({ supabase }, taskId) => {
    const { data, error } = await supabase.from('tasks').delete().eq('id', taskId).select('id');
    return toResult(error, Boolean(data?.length));
  });
}
