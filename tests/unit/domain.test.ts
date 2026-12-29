import { describe, expect, test } from 'vitest';
import { addDays, isoWeekday, toLocal, weekStart } from '../../src/domain/dates';
import { consistency, pastWeeks, weekProgress } from '../../src/domain/progress';
import { pickReminder, reminderFor, reminderHour, type SkillState } from '../../src/domain/reminders';
import { ideas, type IdeasInput } from '../../src/domain/ideas';

// Semana del lunes 2027-03-01 al domingo 2027-03-07.
const skill = (s: Partial<SkillState> = {}): SkillState =>
  ({ id: 's1', name: 'Inglés', target: 3, status: 'active', createdOn: '2027-01-01', days: [], reminders: [], ...s });

describe('fechas', () => {
  test('la semana empieza el lunes, también al cambiar de año', () => {
    expect(isoWeekday('2027-03-07')).toBe(7);
    expect(weekStart('2027-03-07')).toBe('2027-03-01');
    expect(weekStart('2027-01-01')).toBe('2026-12-28');
  });
  test('usa la zona de la persona, no la del servidor', () => {
    expect(toLocal(new Date('2027-03-02T03:30:00Z'), 'America/Bogota')).toEqual({ date: '2027-03-01', hour: 22 });
    expect(toLocal(new Date('2027-03-02T05:00:00Z'), 'America/Bogota')).toEqual({ date: '2027-03-02', hour: 0 });
  });
});

describe('progreso', () => {
  test('dos prácticas el mismo día cuentan como un día', () => {
    expect(weekProgress(['2027-03-01', '2027-03-01', '2027-03-02'], 3, '2027-03-03')).toMatchObject({ done: 2, met: false });
  });
  test('no pasa del 100 % ni cuenta la semana anterior', () => {
    const days = ['2027-02-28', '2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04'];
    expect(weekProgress(days, 3, '2027-03-04')).toEqual({ done: 4, target: 3, ratio: 1, met: true });
  });
  test('la constancia ignora la semana actual y la semana en que se creó', () => {
    expect(consistency(['2027-02-15', '2027-02-16', '2027-03-01'], 2, '2027-02-10', '2027-03-03')).toEqual({ met: 1, total: 2 });
    expect(pastWeeks([], '2027-03-01', '2027-03-03')).toEqual([]);
  });
});

describe('recordatorios', () => {
  test('calla mientras haya margen y avisa cuando quedan los días justos', () => {
    expect(reminderFor(skill(), '2027-03-04')).toBeNull();
    expect(reminderFor(skill(), '2027-03-05')).toEqual({ skillId: 's1', kind: 'meta', needed: 3, remaining: 3 });
  });
  test.each([
    ['ya practicó hoy', { days: ['2027-03-05'] }],
    ['ya cumplió la meta', { days: ['2027-03-01', '2027-03-02', '2027-03-03'] }],
    ['está en pausa', { status: 'paused' as const }],
    ['se creó ayer', { createdOn: '2027-03-04' }],
    ['ya hubo dos esta semana', { target: 7, reminders: ['2027-03-01', '2027-03-02'] }],
  ])('no avisa si %s', (_, s) => expect(reminderFor(skill(s), '2027-03-05')).toBeNull());

  test('tras tres ignorados espera 14 días, y tras cinco se detiene', () => {
    const three = ['2027-02-05', '2027-02-06', '2027-02-19'];
    expect(reminderFor(skill({ reminders: three }), '2027-03-04')).toBeNull();
    expect(reminderFor(skill({ reminders: three }), '2027-03-05')?.kind).toBe('retomar');
    expect(reminderFor(skill({ reminders: [...three, '2027-03-05', '2027-03-19'] }), '2027-04-09')).toBeNull();
  });
  test('una práctica reinicia la cuenta de ignorados', () => {
    const s = skill({ reminders: ['2027-02-05', '2027-02-06', '2027-02-19'], days: ['2027-02-20'] });
    expect(reminderFor(s, '2027-03-05')?.kind).toBe('meta');
  });
  test('practicar el mismo día del recordatorio cuenta como respuesta', () => {
    const s = skill({ reminders: ['2027-02-05', '2027-02-06', '2027-02-19'], days: ['2027-02-05'] });
    expect(reminderFor(s, '2027-03-05')?.kind).toBe('meta');
  });
  test('elige una sola habilidad: la más urgente y, si empatan, la más olvidada', () => {
    const a = skill({ id: 'a', target: 3, days: ['2027-02-20'] }), b = skill({ id: 'b', target: 3, days: ['2027-02-10'] });
    expect(pickReminder([a, b], '2027-03-05')?.skillId).toBe('b');
    expect(pickReminder([b, { ...a, target: 5 }], '2027-03-05')?.skillId).toBe('a');
    expect(pickReminder([], '2027-03-05')).toBeNull();
  });
  test('la hora sigue el hábito, dentro de un horario razonable', () => {
    expect(reminderHour(7, [20, 20, 20, 20, 20])).toBe(7);
    expect(reminderHour(null, [20, 20])).toBe(18);
    expect(reminderHour(null, [19, 20, 20, 20, 21])).toBe(19);
    expect(reminderHour(null, [5, 6, 6, 6, 7])).toBe(8);
  });
});

describe('ideas', () => {
  const today = '2027-03-05';
  const input = (i: Partial<IdeasInput> = {}): IdeasInput =>
    ({ today, completions: [], completedToday: 0, openTasks: [], skills: [], responses: [], ...i });
  const history = (days: number, perDay: number, hour = 9) =>
    Array.from({ length: days * perDay }, (_, i) => ({ date: addDays(today, -1 - (i % days)), hour }));
  const due = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `t${i}`, title: 'x', dueDate: today, postponed: 0 }));

  test('sin datos suficientes no opina', () => {
    expect(ideas(input())).toEqual([]);
    expect(ideas(input({ completions: history(7, 2), openTasks: due(9) }))).toEqual([]);
  });
  test('sobrecarga: el doble de lo habitual', () => {
    const base = { completions: history(10, 3, 9).map((c, i) => ({ ...c, hour: [9, 14, 20][i % 3] })) };
    expect(ideas(input({ ...base, openTasks: due(6) }))).toEqual([{ kind: 'sobrecarga', subject: '', load: 6, typical: 3 }]);
    expect(ideas(input({ ...base, openTasks: due(5) }))).toEqual([]);
  });
  test('tarea aplazada tres veces', () => {
    const t = { id: 't', title: 'Llamar', dueDate: null };
    expect(ideas(input({ openTasks: [{ ...t, postponed: 2 }] }))).toEqual([]);
    expect(ideas(input({ openTasks: [{ ...t, postponed: 3 }] }))[0]).toMatchObject({ kind: 'aplazada', subject: 't', times: 3 });
  });
  test('propone bajar la meta solo tras cuatro semanas sin cumplirla', () => {
    const s = skill({ target: 5, days: ['2027-02-01', '2027-02-02', '2027-02-09', '2027-02-10', '2027-02-16', '2027-02-23', '2027-02-24'] });
    expect(ideas(input({ skills: [s] }))).toEqual([{ kind: 'meta', subject: 's1', name: 'Inglés', current: 5, suggested: 2 }]);
    expect(ideas(input({ skills: [{ ...s, createdOn: '2027-02-10' }] }))).toEqual([]);
    expect(ideas(input({ skills: [{ ...s, days: [] }] }))).toEqual([]);
  });
  test('mejor momento: la mitad o más en una franja', () => {
    expect(ideas(input({ completions: history(10, 2) }))).toEqual([{ kind: 'momento', subject: '', band: 'mañana', share: 1 }]);
  });
  test('descarta por 30 días y descansa 7 si fue útil', () => {
    const openTasks = [{ id: 't', title: 'x', dueDate: null, postponed: 4 }];
    const r = (response: 'useful' | 'dismissed', ago: number) =>
      ideas(input({ openTasks, responses: [{ kind: 'aplazada', subject: 't', response, on: addDays(today, -ago) }] })).length;
    expect([r('dismissed', 29), r('dismissed', 30), r('useful', 6), r('useful', 7)]).toEqual([0, 1, 0, 1]);
  });
});
