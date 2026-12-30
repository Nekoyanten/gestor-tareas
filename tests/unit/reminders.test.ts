import { describe, expect, test } from 'vitest';
import { dismissReminder, reminderNow, sendReminder, type SentReminder } from '@/domain/reminders';
import type { Practice, Skill } from '@/domain/skills';
import { formatReminder } from '@/features/shared/format';

const zone = 'America/Bogota';
const sunday = '2027-03-07';
const skill = (id: string, change: Partial<Skill> = {}): Skill =>
  ({ id, name: id, target: 1, status: 'active', createdAt: '2027-01-01T15:00:00.000Z', ...change });
const practice = (date: string, hour: number | null = null, skillId = 'a'): Practice => ({ skillId, taskId: null, date, hour });
const sent = (date: string, dismissed = false, skillId = 'a'): SentReminder => ({ skillId, kind: 'meta', date, dismissed });
const data = (change: Partial<{ skills: Skill[]; practices: Practice[]; reminders: SentReminder[] }> = {}) =>
  ({ skills: [skill('a')], practices: [], reminders: [], ...change });
const at = (d: ReturnType<typeof data>, hour: number | null, today = sunday) => reminderNow(d, today, hour, zone);

describe('cuándo aparece', () => {
  test('sin costumbre conocida, desde las 6 de la tarde', () => {
    expect(at(data(), 17)).toBeNull();
    expect(at(data(), 18)).toMatchObject({ skill: { id: 'a' }, kind: 'meta', needed: 1, remaining: 1, sent: false });
  });
  test('con cinco prácticas recientes, una hora antes de la habitual', () => {
    const practices = ['02-22', '02-23', '02-24', '02-25', '02-26'].map((d) => practice(`2027-${d}`, 10));
    expect(at(data({ practices }), 8)).toBeNull();
    expect(at(data({ practices }), 9)).not.toBeNull();
    // Las de hace más de 28 días y las que no tienen hora no cuentan.
    expect(at(data({ practices: practices.map((p) => ({ ...p, date: '2027-01-20' })) }), 9)).toBeNull();
    expect(at(data({ practices: practices.map((p) => ({ ...p, hour: null })) }), 9)).toBeNull();
  });
  test('si la app no está a la vista no se muestra ni se anota', () => {
    const d = data();
    expect(at(d, null)).toBeNull();
    expect(sendReminder(d, sunday, null, zone)).toBe(d);
  });
});

describe('uno al día', () => {
  test('mostrarlo lo anota una sola vez, y sigue visible aunque la hora no llegue', () => {
    const once = sendReminder(data(), sunday, 18, zone);
    expect(once.reminders).toEqual([sent(sunday)]);
    expect(sendReminder(once, sunday, 19, zone)).toBe(once);
    expect(at(once, 10)).toMatchObject({ sent: true });
  });
  test('«Hoy no» lo quita y no aparece el de otra habilidad', () => {
    const two = sendReminder(data({ skills: [skill('a'), skill('b')] }), sunday, 18, zone);
    expect(at(dismissReminder(two, sunday), 20)).toBeNull();
  });
  test.each([
    ['practicó hoy', { practices: [practice(sunday)] }],
    ['cumplió la meta', { practices: [practice('2027-03-02')] }],
    ['la pausó', { skills: [skill('a', { status: 'paused' })] }],
    ['la eliminó', { skills: [skill('b')] }],
  ])('desaparece si %s, sin dar paso a otro', (_, change) => {
    expect(at(data({ ...change, reminders: [sent(sunday)] }), 20)).toBeNull();
  });
});

test('la cuenta de ignorados sale de lo guardado', () => {
  const reminders = ['2027-02-07', '2027-02-14', '2027-02-21'].map((d) => sent(d, true));
  expect(at(data({ reminders }), 18, '2027-03-06')).toBeNull(); // 13 días después
  expect(at(data({ reminders }), 18)).toMatchObject({ kind: 'retomar' });
  expect(at(data({ reminders, practices: [practice('2027-02-22')] }), 18)).toMatchObject({ kind: 'meta' });
});

test('el texto dice lo que falta sin reclamar', () => {
  const text = (kind: 'meta' | 'retomar', done: number, needed: number, remaining: number) => formatReminder({ kind, done, needed, remaining });
  expect(text('meta', 1, 2, 2)).toBe('te faltan 2 días para tu meta y la semana termina el domingo.');
  expect(text('meta', 2, 1, 1)).toBe('te falta 1 día para tu meta y la semana termina hoy.');
  expect(text('meta', 1, 2, 1)).toBe('llevas 1 de 3 días esta semana. Practicar hoy también suma.');
  expect(text('retomar', 0, 3, 5)).toContain('pausarla');
});
