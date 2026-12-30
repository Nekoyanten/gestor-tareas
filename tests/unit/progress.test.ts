import { expect, test } from 'vitest';
import { tasksWeek } from '@/domain/progress';
import { completedDates, type Task } from '@/domain/tasks';
import { formatChange, formatConsistency, formatTasks } from '@/features/shared/format';

const today = '2027-03-03'; // miércoles

test('cuenta por día y compara con la semana anterior solo hasta el mismo día', () => {
  const dates = ['2027-03-01', '2027-03-01', '2027-03-03', // esta semana
    '2027-02-22', '2027-02-24', // lunes y miércoles pasados
    '2027-02-25', '2027-02-28', '2027-02-21']; // después del miércoles, o antes de esa semana
  expect(tasksWeek(dates, today)).toEqual({ perDay: [2, 0, 1, 0, 0, 0, 0], total: 3, before: 2 });
  expect(tasksWeek([], today)).toEqual({ perDay: [0, 0, 0, 0, 0, 0, 0], total: 0, before: 0 });
});

test('una tarea hecha de noche cuenta en el día local', () => {
  const task = (completedAt: string | null) => ({ completedAt }) as Task;
  expect(completedDates([task('2027-03-04T03:30:00.000Z'), task(null)], 'America/Bogota')).toEqual([today]);
});

test('los textos dicen las cifras en singular y plural', () => {
  expect([formatTasks(0), formatTasks(1), formatTasks(2)]).toEqual(['0 tareas hechas', '1 tarea hecha', '2 tareas hechas']);
  expect([formatConsistency({ met: 1, total: 1 }), formatConsistency({ met: 5, total: 8 })]).toEqual(['Cumpliste 1 de 1 semana.', 'Cumpliste 5 de 8 semanas.']);
  expect([formatChange(5, 2), formatChange(1, 3), formatChange(2, 2), formatChange(4, 0)]).toEqual([
    '3 más que la semana pasada a esta altura', '2 menos que la semana pasada a esta altura', 'Igual que la semana pasada a esta altura', null,
  ]);
});
