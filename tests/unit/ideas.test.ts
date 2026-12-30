import { expect, test } from 'vitest';
import { addDays } from '@/domain/dates';
import { currentIdeas, ideaForToday, respondToIdea, type Idea } from '@/domain/ideas';
import type { Skill } from '@/domain/skills';
import type { Task } from '@/domain/tasks';
import type { Workspace } from '@/domain/workspace';
import { formatIdea } from '@/features/ideas/format';

const zone = 'America/Bogota';
const today = '2027-03-07'; // domingo
const task = (id: string, change: Partial<Task> = {}): Task =>
  ({ id, title: id, notes: '', due: null, createdAt: '2027-01-01T15:00:00.000Z', completedAt: null, postponed: 0, skillId: null, ...change });
const data = (change: Partial<Workspace> = {}): Workspace => ({ tasks: [], skills: [], practices: [], reminders: [], ideaResponses: [], ...change });
/** `n` tareas completadas a las 9 a. m., una por día, hasta hace `until` días. */
const done = (n: number, until = 1) =>
  Array.from({ length: n }, (_, i) => task(`h${i}`, { completedAt: `${addDays(today, -until - i)}T14:00:00.000Z` }));
const skill: Skill = { id: 's', name: 'Inglés', target: 1, status: 'active', createdAt: '2027-01-01T15:00:00.000Z' };

test('observa los 28 días anteriores en la hora local, sin contar hoy', () => {
  const kinds = (tasks: Task[]) => currentIdeas(data({ tasks }), today, zone).map((i) => i.kind);
  expect(kinds(done(20))).toEqual(['momento']);
  expect(kinds(done(20, 0))).toEqual([]); // una es de hoy: quedan 19
  expect(kinds(done(20, 9))).toEqual(['momento']); // hasta hace 28 días
  expect(kinds(done(20, 10))).toEqual([]);
});

test('la sobrecarga cuenta lo vencido y lo de hoy, no lo futuro ni lo que no tiene fecha', () => {
  const open = (due: string | null, n: number) => Array.from({ length: n }, (_, i) => task(`${due}${i}`, { due }));
  const base = [...done(10), ...open(today, 2), ...open('2027-03-01', 2), ...open('2027-03-08', 3), ...open(null, 3)];
  expect(currentIdeas(data({ tasks: base }), today, zone)).toEqual([]);
  expect(currentIdeas(data({ tasks: [...base, task('una más', { due: today })] }), today, zone)).toEqual([{ kind: 'sobrecarga', subject: '', load: 5, typical: 1 }]);
});

test('una tarea aplazada deja de aparecer al completarla', () => {
  const moved = task('banco', { postponed: 3 });
  expect(currentIdeas(data({ tasks: [moved] }), today, zone)).toHaveLength(1);
  expect(currentIdeas(data({ tasks: [{ ...moved, completedAt: '2027-03-07T14:00:00.000Z' }] }), today, zone)).toEqual([]);
});

test('en Hoy el recordatorio va primero, y ese día no hay idea aunque se descarte', () => {
  const d = data({ tasks: [task('banco', { postponed: 3 })], skills: [skill] });
  expect(ideaForToday(d, today, 10, zone)).toMatchObject({ kind: 'aplazada' }); // antes de la hora del aviso
  expect(ideaForToday(d, today, 18, zone)).toBeNull();
  expect(ideaForToday({ ...d, reminders: [{ skillId: 's', kind: 'meta', date: today, dismissed: true }] }, today, 20, zone)).toBeNull();
  expect(ideaForToday(data(), today, 20, zone)).toBeNull();
});

test('responder la oculta, reemplaza la respuesta anterior y olvida las vencidas', () => {
  const d = data({ tasks: [task('banco', { postponed: 3 })], ideaResponses: [
    { kind: 'momento', subject: '', response: 'dismissed', on: addDays(today, -30) },
    { kind: 'momento', subject: '', response: 'dismissed', on: addDays(today, -29) },
    { kind: 'aplazada', subject: 'banco', response: 'useful', on: addDays(today, -8) },
  ] });
  const [idea] = currentIdeas(d, today, zone);
  const next = respondToIdea(d, idea, 'dismissed', today);
  expect(next.ideaResponses).toEqual([d.ideaResponses[1], { kind: 'aplazada', subject: 'banco', response: 'dismissed', on: today }]);
  expect(currentIdeas(next, today, zone)).toEqual([]);
});

test.each<[Idea, string]>([
  [{ kind: 'sobrecarga', subject: '', load: 9, typical: 4 }, 'Hoy tienes 9 tareas y sueles completar 4.'],
  [{ kind: 'aplazada', subject: 't', title: 'Llamar al banco', times: 3 }, 'Has movido «Llamar al banco» 3 veces.'],
  [{ kind: 'meta', subject: 's', name: 'Inglés', current: 5, suggested: 1 }, 'cerca de 1 día por semana. ¿Bajamos la meta de 5 a 1?'],
  [{ kind: 'momento', subject: '', band: 'mañana', share: 0.618 }, 'Completas el 62 % de tus tareas en la mañana.'],
])('texto de %o', (idea, text) => expect(formatIdea(idea)).toContain(text));
