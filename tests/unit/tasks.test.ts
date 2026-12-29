import { describe, expect, test } from 'vitest';
import { codeSchema, emailSchema, timezoneSchema } from '@/features/auth/schema';
import { applyChange, formatDue, toSections, type Task } from '@/features/tasks/model';
import { newTaskSchema, taskPatchSchema } from '@/features/tasks/schema';

const today = '2027-03-05'; // viernes
const task = (id: string, due: string | null, done = false): Task => ({ id, title: id, notes: '', due, done });
const names = (tasks: Task[], view: 'hoy' | 'pendientes' | 'hechas') =>
  toSections(tasks, view, today).map((s) => [s.title, s.tasks.map((t) => t.id)]);

describe('secciones', () => {
  const tasks = [task('mañana', '2027-03-06'), task('sin', null), task('hecha', '2027-03-01', true), task('hoy', today), task('ayer', '2027-03-04'), task('antes', '2027-02-01')];

  test('Hoy muestra lo vencido, lo de hoy y al final lo hecho', () => {
    expect(names(tasks, 'hoy')).toEqual([['Vencidas', ['antes', 'ayer']], ['Hoy', ['hoy', 'hecha']]]);
  });
  test('Pendientes reparte todo por fecha', () => {
    expect(names(tasks.filter((t) => !t.done), 'pendientes')).toEqual([
      ['Vencidas', ['antes', 'ayer']], ['Hoy', ['hoy']], ['Próximas', ['mañana']], ['Sin fecha', ['sin']],
    ]);
  });
  test('sin tareas no hay secciones', () => {
    expect([names([], 'hoy'), names([], 'pendientes'), names([], 'hechas')]).toEqual([[], [], []]);
  });
});

test('los cambios agregan, reemplazan y quitan sin alterar la lista original', () => {
  const list = [task('a', null)];
  expect(applyChange(list, { type: 'put', task: task('b', null) }).map((t) => t.id)).toEqual(['a', 'b']);
  expect(applyChange(list, { type: 'put', task: task('a', null, true) })).toEqual([task('a', null, true)]);
  expect(applyChange(list, { type: 'remove', id: 'a' })).toEqual([]);
  expect(list).toEqual([task('a', null)]);
});

test.each([
  ['2027-03-05', 'hoy'], ['2027-03-06', 'mañana'], ['2027-03-04', 'ayer'], ['2027-03-02', 'hace 3 días'],
])('la fecha %s se lee «%s»', (due, text) => expect(formatDue(due, today)).toBe(text));

test('las fechas lejanas muestran el día, y el año solo si están a más de seis meses', () => {
  expect(formatDue('2027-03-08', today)).toBe('lunes');
  expect(formatDue('2027-04-20', today)).toMatch(/^20 abr\.?$/);
  expect(formatDue('2028-01-02', today)).toMatch(/^2 ene\.? 2028$/);
});

describe('validación', () => {
  const id = '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d';
  test.each([['', false], ['   ', false], ['a', true], ['a'.repeat(200), true], ['a'.repeat(201), false]])('título %#', (title, valid) => {
    expect(newTaskSchema.safeParse({ id, title, due: null }).success).toBe(valid);
  });
  test('recorta espacios y rechaza fechas imposibles', () => {
    expect(newTaskSchema.parse({ id, title: '  Leer ', due: today }).title).toBe('Leer');
    expect(newTaskSchema.safeParse({ id, title: 'Leer', due: '2027-02-30' }).success).toBe(false);
  });
  test('una edición sin cambios o con campos ajenos no pasa', () => {
    expect(taskPatchSchema.safeParse({}).success).toBe(false);
    expect(taskPatchSchema.safeParse({ completed_at: 'x' }).success).toBe(false);
  });
  test('correo, código y zona horaria', () => {
    expect(emailSchema.parse(' Ana@Correo.com ')).toBe('ana@correo.com');
    expect(codeSchema.safeParse('12345').success).toBe(false);
    expect(timezoneSchema.safeParse('America/Bogota').success).toBe(true);
    expect(timezoneSchema.safeParse('Marte/Olimpo').success).toBe(false);
  });
});
