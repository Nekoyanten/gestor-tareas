import { describe, expect, test } from 'vitest';
import { addTask, dayProgress, editTask, removeTask, setDone, toSections, type Task, type View } from '@/domain/tasks';
import { formatDue } from '@/features/shared/format';

const today = '2027-03-05'; // viernes
const zone = 'America/Bogota';
const now = new Date('2027-03-05T15:00:00Z');
const task = (id: string, due: string | null, completedAt: string | null = null): Task =>
  ({ id, title: id, notes: '', due, createdAt: '2027-01-01T00:00:00.000Z', completedAt, postponed: 0, skillId: null });
const names = (tasks: Task[], view: View) => toSections(tasks, view, today, zone).map((s) => [s.title, s.tasks.map((t) => t.id)]);

describe('secciones', () => {
  const tasks = [
    task('mañana', '2027-03-06'), task('sin', null), task('hecha', '2027-03-01', '2027-03-05T14:00:00.000Z'),
    task('hecha ayer', today, '2027-03-05T04:59:00.000Z'), // 11:59 p. m. del día 4 en Bogotá
    task('hoy', today), task('ayer', '2027-03-04'), task('antes', '2027-02-01'),
    task('hace 13 días', null, '2027-02-20T15:00:00.000Z'), task('hace 14 días', null, '2027-02-19T15:00:00.000Z'),
  ];
  test('Hoy muestra lo vencido, lo de hoy y al final lo que se hizo hoy en la hora local', () => {
    expect(names(tasks, 'hoy')).toEqual([['Vencidas', ['antes', 'ayer']], ['Hoy', ['hoy', 'hecha']]]);
  });
  test('Pendientes reparte todo por fecha', () => {
    expect(names(tasks, 'pendientes')).toEqual([
      ['Vencidas', ['antes', 'ayer']], ['Hoy', ['hoy']], ['Próximas', ['mañana']], ['Sin fecha', ['sin']],
    ]);
  });
  test('Hechas muestra 14 días, de lo más reciente a lo más antiguo', () => {
    expect(names(tasks, 'hechas')).toEqual([['', ['hecha', 'hecha ayer', 'hace 13 días']]]);
  });
  test('sin tareas no hay secciones', () => {
    expect([names([], 'hoy'), names([], 'pendientes'), names([], 'hechas')]).toEqual([[], [], []]);
  });
});

describe('cambios', () => {
  const list = [task('a', today), task('b', null)];

  test('crear agrega una tarea pendiente', () => {
    expect(addTask([], { id: 'a', title: 'Leer', due: today, skillId: null }, now)).toEqual([
      { id: 'a', title: 'Leer', due: today, notes: '', createdAt: now.toISOString(), completedAt: null, postponed: 0, skillId: null },
    ]);
  });
  test('completar dos veces conserva la primera hora, y reabrir la quita', () => {
    const done = setDone(list, 'a', true, now);
    expect(done[0].completedAt).toBe(now.toISOString());
    expect(setDone(done, 'a', true, new Date('2027-03-06T00:00:00Z'))[0].completedAt).toBe(now.toISOString());
    expect(setDone(done, 'a', false, now)).toEqual(list);
  });
  test('solo aplazar una fecha que ya existía suma al contador', () => {
    const count = (id: string, due: string | null) => editTask(list, id, { due }).find((t) => t.id === id)!.postponed;
    expect([count('a', '2027-03-06'), count('a', '2027-03-01'), count('a', today), count('a', null), count('b', today)]).toEqual([1, 0, 0, 0, 0]);
    expect(editTask(list, 'a', { title: 'otra' })[0].postponed).toBe(0);
  });
  test('editar y eliminar no tocan las demás ni la lista original', () => {
    expect(editTask(list, 'a', { notes: 'x' })[1]).toBe(list[1]);
    expect(removeTask(list, 'a')).toEqual([list[1]]);
    expect(list).toEqual([task('a', today), task('b', null)]);
  });
});

test.each([
  ['2027-03-05', 'hoy'], ['2027-03-06', 'mañana'], ['2027-03-04', 'ayer'], ['2027-03-02', 'hace 3 días'], ['2027-03-08', 'lunes'],
])('la fecha %s se lee «%s»', (due, text) => expect(formatDue(due, today)).toBe(text));

test('las fechas lejanas muestran el día, y el año solo si están a más de seis meses', () => {
  expect(formatDue('2027-04-20', today)).toMatch(/^20 abr\.?$/);
  expect(formatDue('2028-01-02', today)).toMatch(/^2 ene\.? 2028$/);
});

test('el avance del día cuenta lo vencido, lo de hoy y lo hecho hoy', () => {
  const tasks = [task('vencida', '2027-03-01'), task('hoy', today), task('hecha hoy', today, '2027-03-05T14:00:00.000Z'),
    task('mañana', '2027-03-06'), task('hecha ayer', '2027-03-04', '2027-03-04T14:00:00.000Z')];
  expect(dayProgress(tasks, today, zone)).toEqual({ done: 1, total: 3 });
  expect(dayProgress([], today, zone)).toEqual({ done: 0, total: 0 });
});
