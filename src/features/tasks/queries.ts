import 'server-only';
import { addDays, toLocal } from '@/domain/dates';
import { requireSession } from '@/lib/session';
import type { Task } from './model';

const DAY = 86_400_000;
const DONE_DAYS = 14;
const columns = 'id, title, notes, due:due_date, completed_at';

type Row = Omit<Task, 'done'> & { completed_at: string | null };
const toTask = ({ completed_at, ...row }: Row): Task => ({ ...row, done: completed_at !== null });

async function context() {
  const { supabase, userId } = await requireSession();
  const { data } = await supabase.from('user_settings').select('timezone').eq('user_id', userId).single().throwOnError();
  const now = new Date();
  return { supabase, userId, now, timezone: data.timezone, today: toLocal(now, data.timezone).date };
}
type Context = Awaited<ReturnType<typeof context>>;

const pending = ({ supabase, userId }: Context) =>
  supabase.from('tasks').select(columns).eq('assignee_id', userId).is('completed_at', null).order('due_date').order('created_at');

const doneSince = ({ supabase, userId, now }: Context, days: number) =>
  supabase.from('tasks').select(columns).eq('completed_by', userId)
    .gte('completed_at', new Date(now.getTime() - days * DAY).toISOString()).order('completed_at', { ascending: false });

/** Lo vencido, lo de hoy y lo que ya se hizo hoy. */
export async function getToday() {
  const ctx = await context();
  const [open, done] = await Promise.all([
    pending(ctx).lte('due_date', ctx.today).throwOnError(),
    doneSince(ctx, 2).throwOnError(),
  ]);
  const doneToday = done.data.filter((t) => toLocal(new Date(t.completed_at!), ctx.timezone).date === ctx.today);
  return { today: ctx.today, tasks: [...open.data, ...doneToday].map(toTask) };
}

export async function getPending() {
  const ctx = await context();
  const { data } = await pending(ctx).throwOnError();
  return { today: ctx.today, tasks: data.map(toTask) };
}

export async function getDone() {
  const ctx = await context();
  const { data } = await doneSince(ctx, DONE_DAYS + 1).throwOnError();
  const first = addDays(ctx.today, 1 - DONE_DAYS);
  return { today: ctx.today, tasks: data.filter((t) => toLocal(new Date(t.completed_at!), ctx.timezone).date >= first).map(toTask) };
}
