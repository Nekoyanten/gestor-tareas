import { describe, expect, test } from 'vitest';
import { addPractice, addSkill, editSkill, hasManualPractice, practiceDays, removePractice, weekMarks, type Skill } from '@/domain/skills';
import { addTask } from '@/domain/tasks';
import { completeTask, removeSkill, updateTask, type Workspace } from '@/domain/workspace';
import { formatWeek } from '@/features/shared/format';

const zone = 'America/Bogota';
const now = new Date('2027-03-06T03:30:00Z'); // viernes 5, 10:30 p. m. en Bogotá
const today = '2027-03-05';
const skill = (id: string): Skill => ({ id, name: id, target: 3, status: 'active', createdAt: '2027-01-01T00:00:00.000Z' });
const start: Workspace = {
  tasks: addTask([], { id: 't', title: 'Leer', due: null, skillId: 'inglés' }, now),
  skills: [skill('inglés'), skill('guitarra')],
  practices: [],
  reminders: [],
  ideaResponses: [],
};
const complete = (data: Workspace, done = true, at = now) => completeTask(data, 't', done, at, zone);

describe('una tarea con habilidad', () => {
  test('al completarse registra la práctica en el día local', () => {
    expect(complete(start).practices).toEqual([{ skillId: 'inglés', taskId: 't', date: today, hour: 22 }]);
  });
  test('completarla otra vez no cambia nada, y reabrirla quita la práctica', () => {
    const done = complete(start);
    expect(complete(done, true, new Date('2027-03-09T15:00:00Z'))).toEqual(done);
    expect(complete(done, false)).toEqual(start);
  });
  test('sin habilidad no registra nada', () => {
    expect(complete(updateTask(start, 't', { skillId: null }, zone)).practices).toEqual([]);
  });
  test('si ya estaba hecha, cambiar la habilidad mueve la práctica sin cambiar el día', () => {
    const moved = updateTask(complete(start), 't', { skillId: 'guitarra' }, zone);
    expect(moved.practices).toEqual([{ skillId: 'guitarra', taskId: 't', date: today, hour: 22 }]);
    expect(updateTask(moved, 't', { skillId: null }, zone).practices).toEqual([]);
  });
  test('editar otros datos no toca las prácticas', () => {
    const done = complete(start);
    expect(updateTask(done, 't', { title: 'Leer más' }, zone).practices).toBe(done.practices);
  });
});

describe('práctica a mano', () => {
  test('se anota una sola vez por día y se puede quitar', () => {
    const once = addPractice([], 'inglés', today, 9);
    expect(addPractice(once, 'inglés', today, 20)).toBe(once);
    expect(hasManualPractice(once, 'inglés', today)).toBe(true);
    expect(hasManualPractice(once, 'guitarra', today)).toBe(false);
    expect(removePractice(once, 'inglés', today)).toEqual([]);
  });
  test('quitarla no borra lo que registró una tarea', () => {
    const { practices } = complete(start);
    expect(removePractice(addPractice(practices, 'inglés', today, 9), 'inglés', today)).toEqual(practices);
  });
});

test('crear, editar y eliminar una habilidad', () => {
  expect(addSkill([], { id: 'a', name: 'Inglés', target: 2 }, now)).toEqual([{ id: 'a', name: 'Inglés', target: 2, status: 'active', createdAt: now.toISOString() }]);
  expect(editSkill(start.skills, 'inglés', { status: 'paused' }).map((s) => s.status)).toEqual(['paused', 'active']);
  const left = removeSkill({ ...complete(start), reminders: [{ skillId: 'inglés', kind: 'meta', date: today, dismissed: false }], practices: [...complete(start).practices, { skillId: 'guitarra', taskId: null, date: today, hour: 22 }] }, 'inglés');
  expect(left.skills.map((s) => s.id)).toEqual(['guitarra']);
  expect(left.practices.map((p) => p.skillId)).toEqual(['guitarra']);
  expect(left.reminders).toEqual([]);
  expect(left.tasks).toMatchObject([{ id: 't', skillId: null, completedAt: now.toISOString() }]);
});

test('la semana se marca de lunes a domingo, sin contar la anterior', () => {
  const days = practiceDays([{ skillId: 'a', taskId: null, date: '2027-02-28', hour: null }, { skillId: 'a', taskId: null, date: '2027-03-01', hour: null },
    { skillId: 'b', taskId: null, date: '2027-03-02', hour: null }, { skillId: 'a', taskId: null, date: '2027-03-07', hour: null }], 'a');
  expect(weekMarks(days, today)).toEqual([true, false, false, false, false, false, true]);
});

test.each([[0, 1, '0 de 1 día esta semana'], [2, 3, '2 de 3 días esta semana'], [4, 3, 'meta cumplida, 4 días esta semana'], [1, 1, 'meta cumplida, 1 día esta semana']])(
  '%i de %i se lee «%s»', (done, target, text) => expect(formatWeek({ done, target, met: done >= target })).toBe(text));
