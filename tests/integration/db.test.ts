// Corre la migración real en un Postgres en memoria. `auth` imita lo mínimo de Supabase.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeEach, expect, test } from 'vitest';

const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b', C = '00000000-0000-0000-0000-00000000000c';
const migration = readFileSync(new URL('../../supabase/migrations/0001_inicial.sql', import.meta.url), 'utf8');
let db: PGlite;

type Row = Record<string, string>;
const as = async <T = Row>(user: string, sql: string, params: unknown[] = []): Promise<T[]> =>
  db.transaction(async (tx) => {
    await tx.query(`select set_config('test.uid', $1, true)`, [user]);
    await tx.exec('set local role authenticated');
    return (await tx.query<T>(sql, params)).rows;
  }) as Promise<T[]>;
const admin = async (sql: string) => (await db.query<Row>(sql)).rows;
const newTask = async (user: string, group: string | null = null, assignee: string | null = user) =>
  (await as(user, 'insert into tasks (title, due_date, group_id, created_by, assignee_id) values ($1, $2, $3, $4, $5) returning id',
    ['Leer', '2027-03-01', group, user, assignee]))[0].id as string;
const newGroup = async () => (await as(A, 'insert into groups (name, owner_id) values ($1, $2) returning id, invite_code', ['Casa', A]))[0];
const newSkill = async (user: string) => (await as(user, `insert into skills (name) values ('Inglés') returning id`))[0].id as string;
const link = (user: string, task: string, skill: string) => as(user, 'insert into task_skills (task_id, skill_id) values ($1, $2)', [task, skill]);
const logs = () => admin('select user_id, task_id, practiced_on::text from practice_logs');

beforeEach(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to authenticated; grant execute on function auth.uid to authenticated;`);
  await db.exec(migration);
  await db.exec(`insert into auth.users values ('${A}', 'ana@x.co'), ('${B}', 'beto@x.co'), ('${C}', 'carla@x.co')`);
});

test('completar guarda la práctica una sola vez y reabrir la quita', async () => {
  const task = await newTask(A), skill = await newSkill(A);
  await link(A, task, skill);
  await as(A, 'select complete_task($1)', [task]);
  await as(A, 'select complete_task($1)', [task]);
  expect(await logs()).toHaveLength(1);
  await as(A, 'select reopen_task($1)', [task]);
  expect(await logs()).toHaveLength(0);
});

test('la práctica usa la fecha local de la persona', async () => {
  await as(A, `update user_settings set timezone = 'Pacific/Kiritimati'`);
  const task = await newTask(A);
  await link(A, task, await newSkill(A));
  await as(A, 'select complete_task($1)', [task]);
  const [{ d }] = await admin(`select (now() at time zone 'Pacific/Kiritimati')::date::text d`);
  expect((await logs())[0].practiced_on).toBe(d);
});

test('una habilidad en pausa no suma práctica', async () => {
  const task = await newTask(A), skill = await newSkill(A);
  await link(A, task, skill);
  await as(A, `update skills set status = 'paused'`);
  await as(A, 'select complete_task($1)', [task]);
  expect(await logs()).toHaveLength(0);
});

test('en un grupo, la práctica es de quien completa, con su propia habilidad', async () => {
  const g = await newGroup();
  await as(B, 'select join_group($1)', [g.invite_code]);
  const task = await newTask(A, g.id, B);
  await link(A, task, await newSkill(A));
  await link(B, task, await newSkill(B));
  await as(B, 'select complete_task($1)', [task]);
  await as(A, 'select complete_task($1)', [task]);
  expect((await logs()).map((l) => l.user_id)).toEqual([B]);
  expect(await as(A, 'select * from skills')).toHaveLength(1); // no ve las de B
});

test('quien no es del grupo no ve, crea ni completa', async () => {
  const g = await newGroup(), group = await newTask(A, g.id), own = await newTask(A);
  expect(await as(C, 'select * from tasks')).toHaveLength(0);
  expect(await as(C, 'select * from groups')).toHaveLength(0);
  expect(await as(C, 'select * from profiles')).toHaveLength(1);
  await expect(as(C, 'select complete_task($1)', [group])).rejects.toThrow('not_found');
  await expect(as(C, 'select complete_task($1)', [own])).rejects.toThrow('not_found');
  // Sin responsable y sin RETURNING, para que solo la política de creación pueda rechazarla.
  await expect(as(C, `insert into tasks (title, group_id, created_by) values ('x', $1, $2)`, [g.id, C])).rejects.toThrow('row-level security');
  await expect(as(C, 'select join_group($1)', [A])).rejects.toThrow('not_found');
});

test('solo se asigna a miembros, y al salir la tarea queda sin asignar', async () => {
  const g = await newGroup();
  await expect(newTask(A, g.id, C)).rejects.toThrow();
  await as(B, 'select join_group($1)', [g.invite_code]);
  const task = await newTask(A, g.id, B);
  await as(B, 'delete from group_members where user_id = $1', [B]);
  expect((await admin(`select assignee_id, group_id from tasks where id = '${task}'`))[0]).toEqual({ assignee_id: null, group_id: g.id });
});

test('el dueño no puede salir y un miembro no puede sacar a otros', async () => {
  const g = await newGroup();
  await as(B, 'select join_group($1)', [g.invite_code]);
  await as(C, 'select join_group($1)', [g.invite_code]);
  await as(A, 'delete from group_members where user_id = $1', [A]);
  await as(B, 'delete from group_members where user_id = $1', [C]);
  expect(await admin('select * from group_members')).toHaveLength(3);
  await as(A, 'delete from group_members where user_id = $1', [C]);
  expect(await admin('select * from group_members')).toHaveLength(2);
});

test('una tarea propia no se asigna a otra persona ni se marca hecha por fuera de la función', async () => {
  await expect(newTask(A, null, B)).rejects.toThrow();
  await newTask(A);
  await expect(as(A, 'update tasks set completed_at = now()')).rejects.toThrow('permission denied');
});

test('aplazar cuenta solo cuando la fecha avanza', async () => {
  const id = await newTask(A);
  for (const d of ['2027-03-02', '2027-02-20', null, '2027-04-01', '2027-04-02']) await as(A, 'update tasks set due_date = $1 where id = $2', [d, id]);
  expect((await admin('select postponed_count from tasks'))[0].postponed_count).toBe(2);
});

test('reintentar la creación con el mismo id no duplica la tarea', async () => {
  const create = () => as(A, `insert into tasks (id, title, created_by, assignee_id) values ($1, 'Leer', $1, $1) on conflict (id) do nothing`, [A]);
  await create();
  await create();
  expect(await admin('select id from tasks')).toHaveLength(1);
});

test('no se vincula una tarea con la habilidad de otra persona', async () => {
  const task = await newTask(A), skill = await newSkill(B);
  await expect(link(A, task, skill)).rejects.toThrow();
});

test('máximo un recordatorio por persona y día', async () => {
  const skill = await newSkill(A);
  const send = () => admin(`insert into reminders (user_id, skill_id, kind, sent_on) values ('${A}', '${skill}', 'meta', '2027-03-05')
    on conflict (user_id, sent_on) do nothing returning id`);
  expect(await send()).toHaveLength(1);
  expect(await send()).toHaveLength(0);
});

test('borrar la cuenta conserva las tareas de grupos ajenos', async () => {
  const g = await newGroup();
  await as(B, 'select join_group($1)', [g.invite_code]);
  await newTask(B, g.id); await newTask(B);
  await db.exec(`delete from tasks where group_id is null and created_by = '${B}'; delete from auth.users where id = '${B}'`);
  expect(await admin('select group_id, created_by, assignee_id from tasks')).toEqual([{ group_id: g.id, created_by: null, assignee_id: null }]);
});
