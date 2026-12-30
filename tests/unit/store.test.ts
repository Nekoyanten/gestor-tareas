import { beforeEach, expect, test, vi } from 'vitest';
import { addTask, setDone, type Task } from '@/domain/tasks';
import { clearData, empty, getState, parseData, replaceData, STORAGE_KEY, subscribe, updateData } from '@/infra/store';

const id = '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d';
const now = new Date('2027-03-05T15:00:00Z');
const updateTasks = (change: (tasks: Task[]) => Task[]) => updateData((data) => ({ ...data, tasks: change(data.tasks) }));
const add = (title = 'Leer') => updateTasks((tasks) => addTask(tasks, { id, title, due: '2027-03-05', skillId: null }, now));
const saved = () => localStorage.getItem(STORAGE_KEY);

beforeEach(() => {
  const items = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  });
  vi.stubGlobal('window', new EventTarget());
});

test('lo guardado se vuelve a leer igual', () => {
  expect(getState()).toEqual({ status: 'ready', data: empty });
  expect(add()).toBe(true);
  updateTasks((tasks) => setDone(tasks, id, true, now));
  expect(parseData(saved()!)).toMatchObject({ tasks: [{ title: 'Leer', completedAt: now.toISOString() }] });
  expect(getState()).toEqual({ status: 'ready', data: parseData(saved()!) });
});

test('avisa a la pantalla, y sin cambios entrega el mismo objeto', () => {
  const listener = vi.fn();
  const stop = subscribe(listener);
  add();
  window.dispatchEvent(new Event('storage')); // otra pestaña
  expect(listener).toHaveBeenCalledTimes(2);
  expect(getState()).toBe(getState());
  stop();
  clearData();
  expect(listener).toHaveBeenCalledTimes(2);
});

test('parte de lo último guardado, aunque lo haya escrito otra pestaña', () => {
  getState();
  const other = { ...empty, tasks: addTask([], { id: crypto.randomUUID(), title: 'Otra', due: null, skillId: null }, now) };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(other));
  add();
  expect(getState()).toMatchObject({ data: { tasks: [{ title: 'Otra' }, { title: 'Leer' }] } });
});

test('si no hay espacio lo dice y conserva lo anterior', () => {
  add();
  const before = saved();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
  expect(add('Otra')).toBe(false);
  expect(saved()).toBe(before);
});

test('unos datos dañados no se sobrescriben sin permiso', () => {
  localStorage.setItem(STORAGE_KEY, '{"version":1,"tasks":[{"id"');
  expect(getState()).toEqual({ status: 'damaged' });
  expect(add()).toBe(false);
  expect(saved()).toBe('{"version":1,"tasks":[{"id"');
  expect(clearData()).toBe(true);
  expect(getState().status).toBe('ready');
});

test('una copia solo se acepta con el formato correcto', () => {
  const [task] = addTask([], { id, title: 'Leer', due: null, skillId: null }, now);
  const parse = (change: object, version = 4) => parseData(JSON.stringify({ ...empty, version, tasks: [{ ...task, ...change }] }));
  expect(parse({})).not.toBeNull();
  for (const change of [{ title: '  ' }, { title: 'a'.repeat(201) }, { due: '2027-02-30' }, { id: 'x' }, { completedAt: 'ayer' }]) {
    expect(parse(change)).toBeNull();
  }
  expect(parse({}, 5)).toBeNull();
  expect(parseData('hola')).toBeNull();
  expect(replaceData(parse({})!)).toBe(true);
});

test('los datos de la versión 1 se convierten sin perder tareas', () => {
  const old = { id, title: 'Leer', notes: 'cap. 2', due: null, createdAt: now.toISOString(), completedAt: null, postponed: 1 };
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks: [old] }));
  expect(getState()).toEqual({ status: 'ready', data: { ...empty, tasks: [{ ...old, skillId: null }] } });
  updateTasks((tasks) => setDone(tasks, id, true, now));
  expect(JSON.parse(saved()!)).toMatchObject({ version: 4, tasks: [{ notes: 'cap. 2', completedAt: now.toISOString() }] });
});

test('una habilidad guardada debe tener nombre y una meta de 1 a 7 días', () => {
  const skill = { id, name: 'Inglés', target: 3, status: 'active', createdAt: now.toISOString() };
  const parse = (change: object) => parseData(JSON.stringify({ ...empty, skills: [{ ...skill, ...change }] }));
  expect(parse({})).not.toBeNull();
  for (const change of [{ name: ' ' }, { target: 0 }, { target: 8 }, { target: 2.5 }, { status: 'otra' }]) expect(parse(change)).toBeNull();
});

test('los datos de la versión 2 conservan habilidades y prácticas', () => {
  const skill = { id, name: 'Inglés', target: 3, status: 'active', createdAt: now.toISOString() };
  const practice = { skillId: id, taskId: null, date: '2027-03-04' };
  const old = JSON.stringify({ version: 2, tasks: [], skills: [skill], practices: [practice] });
  expect(parseData(old)).toEqual({ ...empty, skills: [skill], practices: [{ ...practice, hour: null }] });
});

test('los datos de la versión 3 conservan los recordatorios', () => {
  const reminders = [{ skillId: id, kind: 'meta', date: '2027-03-04', dismissed: true }];
  expect(parseData(JSON.stringify({ version: 3, tasks: [], skills: [], practices: [], reminders }))).toEqual({ ...empty, reminders });
});

test('una versión anterior incompleta se rechaza en vez de inventar datos', () => {
  for (const old of [{ version: 1 }, { version: 2, tasks: [], skills: [] }, { version: 3, tasks: [] }, { version: 1, tasks: ['x'] }, {}]) {
    expect(parseData(JSON.stringify(old))).toBeNull();
  }
});
